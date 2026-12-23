-- Review the read-only notification audit before applying this migration.
-- Only events with a stable source identity are deduplicated. Achievement
-- evaluation, system events and ambiguous historical messages are untouched.
begin;

create or replace function public.social_notification_key(kind text, meta jsonb, occurred_at timestamptz)
returns text language sql immutable parallel safe
set search_path = ''
as $$
  select case
    when kind = 'reply_received' and nullif(meta->>'reply_id','') is not null
      then 'reply/' || (meta->>'reply_id')
    when kind = 'mention_received' and nullif(meta->>'reply_id','') is not null
      then 'mention-reply/' || (meta->>'reply_id')
    when kind = 'mention_received' and meta->>'source_kind' = 'post'
      and nullif(meta->>'post_id','') is not null
      then 'mention-post/' || (meta->>'post_id')
    when kind = 'like_received' and nullif(meta->>'post_id','') is not null
      and nullif(meta->>'actor_user_id','') is not null
      -- A later unlike/re-like is a distinct action. Legacy events from
      -- duplicate triggers in the same transaction share their default now().
      and occurred_at is not null
      then 'like/' || (meta->>'post_id') || '/' || (meta->>'actor_user_id')
        || '/' || extract(epoch from occurred_at)::text
    when kind = 'message_received' and nullif(meta->>'message_id','') is not null
      then 'message/' || (meta->>'message_id')
    else null
  end
$$;

-- Hold writes while merging existing rows and installing the unique index.
lock table public.achievement_events in share row exclusive mode;

create temporary table notification_duplicate_map on commit drop as
select id as duplicate_id, keeper_id, user_id
from (
  select id, user_id,
    first_value(id) over (
      partition by user_id, public.social_notification_key(event_type, metadata, created_at)
      order by created_at, id
    ) as keeper_id
  from public.achievement_events
  where public.social_notification_key(event_type, metadata, created_at) is not null
) ranked
where id <> keeper_id;

-- Keep read state if any copy was read. Do the same for legacy hidden state.
update public.user_notification_state state
set seen_notification_ids = array(
      select distinct case when mapping.duplicate_id is null then entry.id else mapping.keeper_id::text end
      from unnest(state.seen_notification_ids) as entry(id)
      left join notification_duplicate_map mapping
        on mapping.duplicate_id::text = entry.id and mapping.user_id = state.user_id
    ),
    hidden_notification_ids = array(
      select distinct case when mapping.duplicate_id is null then entry.id else mapping.keeper_id::text end
      from unnest(state.hidden_notification_ids) as entry(id)
      left join notification_duplicate_map mapping
        on mapping.duplicate_id::text = entry.id and mapping.user_id = state.user_id
    )
where exists (
  select 1 from notification_duplicate_map mapping
  where mapping.user_id = state.user_id
    and (mapping.duplicate_id::text = any(state.seen_notification_ids)
      or mapping.duplicate_id::text = any(state.hidden_notification_ids))
);

delete from public.achievement_events event
using notification_duplicate_map mapping
where event.id = mapping.duplicate_id;

create unique index if not exists achievement_events_social_source_unique
  on public.achievement_events (user_id, public.social_notification_key(event_type, metadata, created_at))
  where public.social_notification_key(event_type, metadata, created_at) is not null;

-- Ignore repeated source events before push queues are populated. The unique
-- index also protects concurrent writers, including older clients.
create or replace function public.dedupe_social_notification()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare source_key text := public.social_notification_key(new.event_type, new.metadata, new.created_at);
begin
  if source_key is null then return new; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text || '/' || source_key, 0));
  if exists (
    select 1 from public.achievement_events e
    where e.user_id = new.user_id
      and public.social_notification_key(e.event_type, e.metadata, e.created_at) = source_key
  ) then return null; end if;
  return new;
end;
$$;
drop trigger if exists dedupe_social_notification on public.achievement_events;
create trigger dedupe_social_notification before insert on public.achievement_events
for each row execute function public.dedupe_social_notification();

-- Mark new post mentions explicitly. Older mentions without reply IDs may
-- have originated from replies, so their source cannot safely be inferred.
create or replace function public.notify_content_discussion_mentions()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.content_type <> 'discussion' or new.publication_status <> 'published'
     or new.moderation_status <> 'visible' then return new; end if;
  insert into public.achievement_events(user_id,event_type,metadata)
  select profile.id,'mention_received',pg_catalog.jsonb_build_object(
    'actor_user_id',new.author_id,
    'actor_name',coalesce(public.notification_actor_name(new.author_id),'Someone'),
    'username',profile.username,'post_id',new.id,'post_slug',new.slug,
    'post_title',new.title,'post_body',left(coalesce(new.body,''),280),
    'source_kind','post'
  )
  from public.profiles profile
  where lower(profile.username) in (
    select distinct lower(match[2])
    from pg_catalog.regexp_matches(coalesce(new.body,'')||' '||coalesce(new.title,''),
      '(^|[^a-zA-Z0-9_])@([a-zA-Z0-9_]{3,32})','g') match
  ) and profile.id <> new.author_id
    and not exists (
      select 1 from public.achievement_events e
      where e.user_id=profile.id and e.event_type='mention_received'
        and e.metadata->>'post_id'=new.id::text and e.metadata->>'reply_id' is null
    );
  return new;
end;
$$;

-- Messages previously stored only the conversation ID and a body preview.
-- Distinct messages can share both, so include the actual message ID going forward.
create or replace function public.notify_message()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.achievement_events (user_id, event_type, metadata)
  select cm.profile_id, 'message_received', pg_catalog.jsonb_build_object(
    'actor_user_id', new.sender_id,
    'actor_name', coalesce(public.notification_actor_name(new.sender_id), 'Someone'),
    'conversation_id', new.conversation_id,
    'message_id', new.id,
    'message_body', left(coalesce(new.body, ''), 140)
  )
  from public.conversation_members cm
  where cm.conversation_id = new.conversation_id and cm.profile_id <> new.sender_id;
  return new;
end;
$$;

revoke all on function public.dedupe_social_notification() from public, anon, authenticated;

-- Legacy writes are mirrored into the canonical Community tables. Only the
-- canonical triggers should create notifications for those writes.
drop trigger if exists trg_notify_post_mentions on public.posts;
drop trigger if exists trg_notify_post_reply on public.post_replies;
drop trigger if exists trg_notify_post_like on public.post_likes;
drop trigger if exists content_entries_notify_discussion_mentions on public.content_entries;
create trigger content_entries_notify_discussion_mentions
after insert or update of body,title,publication_status,moderation_status on public.content_entries
for each row execute function public.notify_content_discussion_mentions();
drop trigger if exists content_replies_notify_discussion_reply on public.content_replies;
create trigger content_replies_notify_discussion_reply
after insert or update of body,publication_status,moderation_status on public.content_replies
for each row execute function public.notify_content_discussion_reply();
drop trigger if exists content_entry_reactions_notify_discussion_like on public.content_entry_reactions;
create trigger content_entry_reactions_notify_discussion_like after insert on public.content_entry_reactions
for each row execute function public.notify_content_discussion_like();
drop trigger if exists trg_notify_message on public.messages;
create trigger trg_notify_message after insert on public.messages
for each row execute function public.notify_message();
commit;
