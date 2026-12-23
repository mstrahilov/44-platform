-- Social notifications retain a snapshot of the actor in metadata. Remove
-- those snapshots when the actor is deleted, including anonymized accounts
-- retained for protected transaction history.
begin;

create index if not exists achievement_events_social_actor_idx
  on public.achievement_events ((metadata->>'actor_user_id'))
  where event_type in ('reply_received', 'like_received', 'message_received', 'mention_received');

create or replace function public.remove_deleted_actor_notifications()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or
    (old.deletion_requested_at is null and new.deletion_requested_at is not null) then
    delete from public.achievement_events
    where event_type in ('reply_received', 'like_received', 'message_received', 'mention_received')
      and metadata->>'actor_user_id' = old.id::text;
  end if;
  return null;
end;
$$;

drop trigger if exists remove_deleted_actor_notifications on public.profiles;
create trigger remove_deleted_actor_notifications
after delete or update of deletion_requested_at on public.profiles
for each row execute function public.remove_deleted_actor_notifications();

create or replace function public.skip_deleted_actor_notifications()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.event_type in ('reply_received', 'like_received', 'message_received', 'mention_received')
    and new.metadata->>'actor_user_id' is not null
    and not exists (
      select 1 from public.profiles p
      where p.id::text = new.metadata->>'actor_user_id'
        and p.deletion_requested_at is null
    ) then
    return null;
  end if;
  return new;
end;
$$;

drop trigger if exists skip_deleted_actor_notifications on public.achievement_events;
create trigger skip_deleted_actor_notifications
before insert on public.achievement_events
for each row execute function public.skip_deleted_actor_notifications();

-- Clean up existing orphaned and anonymized actor notifications.
delete from public.achievement_events e
where e.event_type in ('reply_received', 'like_received', 'message_received', 'mention_received')
  and e.metadata->>'actor_user_id' is not null
  and not exists (
    select 1 from public.profiles p
    where p.id::text = e.metadata->>'actor_user_id'
      and p.deletion_requested_at is null
  );

revoke all on function public.remove_deleted_actor_notifications() from public;
revoke all on function public.skip_deleted_actor_notifications() from public;
commit;
