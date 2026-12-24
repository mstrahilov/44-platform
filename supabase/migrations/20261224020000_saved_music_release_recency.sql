-- Re-saving a release should move it to the top of the user's Library.
-- saved_music_tracks is the source of truth for both track and release views.

create or replace function public.set_saved_music_release(target_item_id uuid, should_save boolean)
returns integer language plpgsql security definer set search_path = public as $$
declare active_user uuid := auth.uid(); affected integer;
begin
  if active_user is null then raise exception 'authentication required'; end if;
  if should_save then
    if not exists (select 1 from public.catalog_items item where item.id = target_item_id
      and item.status = 'published' and item.experience_type = 'music' and item.streaming_enabled) then
      raise exception 'Published playable release not found.';
    end if;
    insert into public.saved_music_tracks(user_id, track_id, saved_at)
      select active_user, track.id, now() from public.tracks track
      where track.item_id = target_item_id
      on conflict (user_id, track_id) do update set saved_at = excluded.saved_at;
    get diagnostics affected = row_count;
  else
    delete from public.saved_music_tracks saved using public.tracks track
      where saved.track_id = track.id and track.item_id = target_item_id and saved.user_id = active_user;
    get diagnostics affected = row_count;
  end if;
  return affected;
end $$;

create or replace function public.sync_saved_music_tracks_for_library_entry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'visible' then
    insert into public.saved_music_tracks(user_id, track_id, saved_at)
    select new.user_id, track.id, now()
    from public.tracks track
    join public.catalog_items item on item.id = track.item_id
    where track.item_id = new.item_id
      and item.experience_type = 'music'
      and item.status = 'published'
    on conflict (user_id, track_id) do update set saved_at = excluded.saved_at;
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

revoke all on function public.set_saved_music_release(uuid, boolean) from public, anon;
grant execute on function public.set_saved_music_release(uuid, boolean) to authenticated;
revoke all on function public.sync_saved_music_tracks_for_library_entry() from public, anon, authenticated;
