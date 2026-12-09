-- Creator deletion from Studio is a permanent removal. Cancelled events stay
-- available with their cancellation state. Removing an event deletes its row
-- and cascades its optional creator_event_related_items relationship.
create or replace function public.set_creator_event_state(
  target_event_id uuid,
  target_state text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if target_state not in ('scheduled', 'cancelled', 'removed') then
    raise exception 'Unsupported event state.' using errcode = '22023';
  end if;

  if target_state = 'removed' then
    delete from public.creator_events
    where id = target_event_id
      and (creator_id = auth.uid() or public.is_platform_admin());
  else
    update public.creator_events
    set lifecycle_state = target_state, updated_at = now()
    where id = target_event_id
      and lifecycle_state <> 'removed'
      and (creator_id = auth.uid() or public.is_platform_admin());
  end if;

  if not found then
    raise exception 'Event not found or not editable by this account.' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.set_creator_event_state(uuid, text) from public, anon;
grant execute on function public.set_creator_event_state(uuid, text) to authenticated;
