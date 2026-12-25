-- Keep creator save metrics independent from current Library membership.
-- Removing a saved release must not lower the total number of times it was
-- saved; a later save creates another durable event.

create table public.item_save_events (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  library_entry_id uuid references public.library_entries(id) on delete set null,
  occurred_at timestamptz not null default now()
);

create index item_save_events_item_occurred_idx
  on public.item_save_events(item_id, occurred_at desc);

alter table public.item_save_events enable row level security;
revoke all on table public.item_save_events from public, anon, authenticated;
grant all on table public.item_save_events to service_role;

-- Existing free Library relationships provide a conservative baseline. Saves
-- removed before this migration cannot be recovered from library_entries.
insert into public.item_save_events(item_id, user_id, library_entry_id, occurred_at)
select item_id, user_id, id, acquired_at
from public.library_entries
where acquisition_type = 'free';

create or replace function public.record_item_save_event()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.acquisition_type <> 'free' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    insert into public.item_save_events(item_id, user_id, library_entry_id, occurred_at)
    values (new.item_id, new.user_id, new.id, coalesce(new.acquired_at, now()));
  elsif new.status = 'visible'
    and (old.status is distinct from new.status or old.acquisition_type is distinct from new.acquisition_type) then
    insert into public.item_save_events(item_id, user_id, library_entry_id, occurred_at)
    values (new.item_id, new.user_id, new.id, coalesce(new.acquired_at, now()));
  end if;

  return new;
end;
$$;

revoke all on function public.record_item_save_event() from public, anon, authenticated;

create trigger library_entries_record_item_save_event
after insert or update of status, acquisition_type on public.library_entries
for each row execute function public.record_item_save_event();

create or replace function public.get_creator_total_saves()
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select count(*)::bigint
  from public.item_save_events event
  join public.catalog_items item on item.id = event.item_id
  where item.author_id = auth.uid();
$$;

revoke all on function public.get_creator_total_saves() from public, anon;
grant execute on function public.get_creator_total_saves() to authenticated, service_role;

comment on table public.item_save_events is
  'Append-only counts of free Library saves, retained after a member removes an item from their Library.';
comment on function public.get_creator_total_saves() is
  'Counts durable free Library save events across Items owned by the signed-in creator.';
