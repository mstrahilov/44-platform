-- Read-only. Compare notification snapshots against their source records.
-- Missing sources may have been deleted. Review before removing any history.
with social as (
  select e.id,e.user_id,e.event_type,e.created_at,e.metadata,
    e.metadata->>'actor_user_id' as actor_id,
    e.metadata->>'post_id' as post_id,
    e.metadata->>'reply_id' as reply_id,
    e.metadata->>'message_id' as message_id
  from public.achievement_events e
  where e.event_type in ('reply_received','mention_received','like_received','message_received')
), sources as (
  select e.*,r.id as canonical_reply_id,r.parent_reply_id,r.author_id,
    r.entry_id,r.body as source_body,p.id as legacy_reply_id,
    m.id as source_message_id
  from social e
  left join public.content_replies r on r.id::text=e.reply_id
  left join public.post_replies p on p.id::text=e.reply_id
  left join public.messages m on m.id::text=e.message_id
), findings as (
  select 'reply_source' as category,jsonb_build_object(
    'notification_id',id,'recipient_id',user_id,'actor_id',actor_id,
    'actor_name',metadata->>'actor_name','post_id',post_id,'reply_id',reply_id,
    'created_at',created_at,'canonical_found',canonical_reply_id is not null,
    'legacy_found',legacy_reply_id is not null,'parent_id',parent_reply_id,
    'actor_matches',author_id::text=actor_id,'post_matches',entry_id::text=post_id,
    'preview_hash',md5(regexp_replace(trim(coalesce(metadata->>'reply_body','')), '[[:space:]]+', ' ', 'g')),
    'source_hash',case when canonical_reply_id is not null then
      md5(regexp_replace(trim(coalesce(source_body,'')), '[[:space:]]+', ' ', 'g')) end
  ) as details
  from sources where event_type='reply_received'
  union all
  select 'repeated_reply_preview',jsonb_build_object(
    'recipient_id',user_id,'actor_id',actor_id,'post_id',post_id,
    'count',count(*),'notification_ids',array_agg(id order by created_at,id),
    'reply_ids',array_agg(reply_id order by created_at,id),
    'first_at',min(created_at),'last_at',max(created_at)
  )
  from social where event_type='reply_received'
    and nullif(metadata->>'reply_body','') is not null
  group by user_id,actor_id,post_id,
    regexp_replace(trim(metadata->>'reply_body'),'[[:space:]]+',' ','g')
  having count(*)>1
  union all
  select 'missing_message_source_id',jsonb_build_object('count',count(*))
  from sources where event_type='message_received' and message_id is null
  union all
  select 'source_summary',jsonb_build_object('event_type',event_type,'count',count(*),
    'missing_reply_source',count(*) filter (where event_type='reply_received'
      and canonical_reply_id is null and legacy_reply_id is null))
  from sources group by event_type
)
select category,details from findings order by category;

-- Inspect source relationships for every social notification. A missing
-- current reaction or changed body can result from an unlike or an edit.
-- Neither proves duplication. Run with a database role that can see sources.
with events as (
  select e.*, nullif(metadata->>'actor_user_id','') actor_id,
    nullif(metadata->>'post_id','') post_id,
    nullif(metadata->>'reply_id','') reply_id,
    nullif(metadata->>'message_id','') message_id
  from public.achievement_events e
  where event_type in ('reply_received','mention_received','like_received','message_received')
), checked as (
  select e.id,e.user_id,e.event_type,e.created_at,e.actor_id,e.post_id,e.reply_id,
    c.id entry_found,c.author_id entry_author,r.id reply_found,r.author_id reply_author,
    r.entry_id reply_entry,r.parent_reply_id,p.author_id parent_author,
    m.id message_found,m.sender_id message_author,
    exists(select 1 from public.content_entry_reactions x
      where x.entry_id=c.id and x.profile_id::text=e.actor_id and x.reaction_type='like') liked,
    exists(select 1 from public.profiles x where x.id::text=e.actor_id) actor_exists
  from events e
  left join public.content_entries c on c.id::text=e.post_id
  left join public.content_replies r on r.id::text=e.reply_id
  left join public.content_replies p on p.id=r.parent_reply_id
  left join public.messages m on m.id::text=e.message_id
)
select event_type,
  case
    when actor_id is not null and not actor_exists then 'actor unavailable'
    when event_type='reply_received' and reply_found is null then 'reply unavailable'
    when event_type='reply_received' and reply_author::text is distinct from actor_id then 'reply actor mismatch'
    when event_type='reply_received' and reply_entry::text is distinct from post_id then 'reply post mismatch'
    when event_type='reply_received' and coalesce(parent_author,entry_author) is distinct from user_id then 'reply recipient mismatch'
    when event_type='mention_received' and reply_id is not null and reply_found is null then 'mentioned reply unavailable'
    when event_type='mention_received' and entry_found is null then 'mentioned post unavailable'
    when event_type='like_received' and not liked then 'current like unavailable'
    when event_type='message_received' and message_found is null then 'message source unavailable or legacy ID absent'
    when event_type='message_received' and message_author::text is distinct from actor_id then 'message actor mismatch'
    else 'source relationship present'
  end as finding,
  count(*) as count, array_agg(id order by created_at,id) as notification_ids
from checked group by 1,2 order by 1,2;

-- Find rapid repeated source replies, including distinct IDs. These are
-- candidates for human review, never automatic deletion.
select r.author_id,r.entry_id,r.parent_reply_id,
  md5(regexp_replace(trim(r.body),'[[:space:]]+',' ','g')) as body_hash,
  a.id as first_reply_id,b.id as second_reply_id,
  a.created_at as first_at,b.created_at as second_at
from public.content_replies a
join public.content_replies b on b.author_id=a.author_id and b.entry_id=a.entry_id
  and b.parent_reply_id is not distinct from a.parent_reply_id
  and (b.created_at,b.id) > (a.created_at,a.id)
  and b.created_at <= a.created_at + interval '10 seconds'
  and regexp_replace(trim(b.body),'[[:space:]]+',' ','g') =
      regexp_replace(trim(a.body),'[[:space:]]+',' ','g')
cross join lateral (select a.author_id,a.entry_id,a.parent_reply_id,a.body) r
where a.reply_type='comment' and b.reply_type='comment'
  and nullif(trim(a.body),'') is not null
order by a.created_at,a.id,b.created_at,b.id;

-- The same achievement title may belong to different releases. Only group
-- by the achievement ID and recipient, and compare with the unlock record.
select e.user_id,e.achievement_id,count(*) as event_count,
  array_agg(e.id order by e.created_at,e.id) as notification_ids,
  array_agg(distinct e.item_id) as item_ids,
  exists(select 1 from public.user_achievements u
    where u.user_id=e.user_id and u.achievement_id=e.achievement_id) as unlock_present
from public.achievement_events e
where e.event_type='achievement_unlocked' and e.achievement_id is not null
group by e.user_id,e.achievement_id
having count(*)>1
order by count(*) desc;

-- Delivery fanout is per subscription/device. Multiple rows for different
-- endpoints are expected and do not represent multiple in-app notifications.
select 'web' as channel,e.event_type,d.status,count(*) as deliveries,
  count(distinct e.id) as events,max(d.attempt_count) as max_attempts
from public.web_push_deliveries d
join public.achievement_events e on e.id=d.achievement_event_id
group by e.event_type,d.status
union all
select 'apns',e.event_type,d.status,count(*),count(distinct e.id),max(d.attempt_count)
from public.apns_deliveries d
join public.achievement_events e on e.id=d.achievement_event_id
group by e.event_type,d.status
order by 1,2,3;

-- Seller notices use a separate ledger with a unique (creator_id,event_key).
-- Internal achievement signals are not rendered as notifications.
select 'seller_notice' as source,count(*) as records
from public.creator_seller_notifications
union all
select 'notification_read_state',count(*) from public.user_notification_state;
