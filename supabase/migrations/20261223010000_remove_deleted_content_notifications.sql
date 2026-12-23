begin;

-- Social events contain source IDs in metadata rather than foreign keys.
-- Remove them when their destination is deleted, including reply cascades.
create index if not exists achievement_events_social_post_idx
  on public.achievement_events ((metadata->>'post_id'))
  where event_type in ('reply_received', 'like_received', 'mention_received');
create index if not exists achievement_events_social_reply_idx
  on public.achievement_events ((metadata->>'reply_id'))
  where event_type in ('reply_received', 'like_received', 'mention_received');

create or replace function public.remove_deleted_content_notifications()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'content_entries' then
    delete from public.achievement_events
    where event_type in ('reply_received', 'like_received', 'mention_received')
      and metadata->>'post_id' = old.id::text;
  else
    delete from public.achievement_events
    where event_type in ('reply_received', 'like_received', 'mention_received')
      and metadata->>'reply_id' = old.id::text;
  end if;
  return null;
end;
$$;

drop trigger if exists remove_deleted_post_notifications on public.content_entries;
create trigger remove_deleted_post_notifications after delete on public.content_entries
for each row execute function public.remove_deleted_content_notifications();
drop trigger if exists remove_deleted_reply_notifications on public.content_replies;
create trigger remove_deleted_reply_notifications after delete on public.content_replies
for each row execute function public.remove_deleted_content_notifications();

-- Remove existing orphaned social notifications with valid source IDs.
delete from public.achievement_events e
where e.event_type in ('reply_received', 'like_received', 'mention_received')
  and (
    (e.metadata->>'post_id' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and not exists (select 1 from public.content_entries p where p.id::text = lower(e.metadata->>'post_id')))
    or
    (e.metadata->>'reply_id' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and not exists (select 1 from public.content_replies r where r.id::text = lower(e.metadata->>'reply_id')))
  );

revoke all on function public.remove_deleted_content_notifications() from public;
commit;
