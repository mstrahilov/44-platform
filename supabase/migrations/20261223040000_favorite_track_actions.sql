-- Add or remove one track without rewriting the other Favorites timestamps.
create function public.set_favorite_track(target_track_id uuid, should_favorite boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  active_user uuid := auth.uid();
  favorite_id uuid;
begin
  if active_user is null then raise exception 'authentication required'; end if;
  select id into favorite_id from public.playlists
    where user_id = active_user and system_key = 'favorites' for update;
  if favorite_id is null then raise exception 'Favorites playlist not found.'; end if;
  if should_favorite then
    perform public.add_track_to_playlist(target_track_id, favorite_id, null);
  else
    delete from public.playlist_tracks
      where playlist_id = favorite_id and track_id = target_track_id;
    update public.playlists set updated_at = now() where id = favorite_id;
  end if;
end;
$$;
revoke all on function public.set_favorite_track(uuid, boolean) from public, anon;
grant execute on function public.set_favorite_track(uuid, boolean) to authenticated;
