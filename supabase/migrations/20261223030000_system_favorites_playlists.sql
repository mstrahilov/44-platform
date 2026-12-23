-- One protected Favorites playlist per account. Existing named playlists remain
-- untouched, including any user-created playlist also named Favorites.
alter table public.playlists add column system_key text;
alter table public.playlists add constraint playlists_system_key_check
  check (system_key is null or system_key = 'favorites');
create unique index playlists_one_system_favorites_per_user
  on public.playlists(user_id) where system_key = 'favorites';

create function public.create_account_favorites_playlist()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.playlists(user_id, title, system_key)
  values (new.id, 'Favorites', 'favorites')
  on conflict (user_id) where system_key = 'favorites' do nothing;
  return new;
end;
$$;
revoke all on function public.create_account_favorites_playlist() from public, anon, authenticated;

create trigger create_account_favorites_playlist
  after insert on auth.users for each row
  execute function public.create_account_favorites_playlist();

insert into public.playlists(user_id, title, system_key)
select id, 'Favorites', 'favorites' from auth.users
on conflict (user_id) where system_key = 'favorites' do nothing;

-- Members can read their system playlist and manage its tracks, while
-- metadata updates and deletion remain available only for personal playlists.
drop policy playlists_owner_all on public.playlists;
create policy playlists_owner_read on public.playlists
  for select to authenticated using (user_id = auth.uid());
create policy playlists_owner_insert on public.playlists
  for insert to authenticated with check (user_id = auth.uid() and system_key is null);
create policy playlists_owner_update on public.playlists
  for update to authenticated using (user_id = auth.uid() and system_key is null)
  with check (user_id = auth.uid() and system_key is null);
create policy playlists_owner_delete on public.playlists
  for delete to authenticated using (user_id = auth.uid() and system_key is null);
