-- A saved music release is a group of saved tracks. Keep legacy Library
-- releases materialized in the per-user track collection and derive release
-- membership from that collection, so removing the last track removes the
-- release from the Releases view without changing download entitlements.

insert into public.saved_music_tracks(user_id, track_id, saved_at)
select entry.user_id, track.id, coalesce(entry.acquired_at, now())
from public.library_entries entry
join public.catalog_items item on item.id = entry.item_id
join public.tracks track on track.item_id = item.id
where entry.status = 'visible'
  and item.experience_type = 'music'
  and item.status = 'published'
on conflict (user_id, track_id) do nothing;

create or replace function public.sync_saved_music_tracks_for_library_entry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'visible' then
    insert into public.saved_music_tracks(user_id, track_id, saved_at)
    select new.user_id, track.id, coalesce(new.acquired_at, now())
    from public.tracks track
    join public.catalog_items item on item.id = track.item_id
    where track.item_id = new.item_id
      and item.experience_type = 'music'
      and item.status = 'published'
    on conflict (user_id, track_id) do nothing;
  else
    delete from public.saved_music_tracks saved
    using public.tracks track
    where saved.user_id = new.user_id
      and saved.track_id = track.id
      and track.item_id = new.item_id;
  end if;
  return new;
end;
$$;

drop trigger if exists library_entries_sync_saved_music_tracks on public.library_entries;
create trigger library_entries_sync_saved_music_tracks
after insert or update of status on public.library_entries
for each row
execute function public.sync_saved_music_tracks_for_library_entry();

revoke all on function public.sync_saved_music_tracks_for_library_entry() from public, anon, authenticated;
