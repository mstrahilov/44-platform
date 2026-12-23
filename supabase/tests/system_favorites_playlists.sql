begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users(id, email, raw_user_meta_data) values
  ('44000000-0000-4000-8000-000000000081', 'favorites-owner@example.test', '{"username":"favorites_owner","display_name":"Favorites Owner"}'),
  ('44000000-0000-4000-8000-000000000082', 'favorites-other@example.test', '{"username":"favorites_other","display_name":"Favorites Other"}');

select is((select count(*)::integer from public.playlists where user_id = '44000000-0000-4000-8000-000000000081' and system_key = 'favorites'), 1, 'new account has one system Favorites playlist');
select is((select title from public.playlists where user_id = '44000000-0000-4000-8000-000000000081' and system_key = 'favorites'), 'Favorites', 'system title is Favorites');

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claim.sub', '44000000-0000-4000-8000-000000000081', true);
select is((select count(*)::integer from public.playlists where system_key = 'favorites'), 1, 'only own Favorites is visible');
with changed as (update public.playlists set title = 'Changed' where system_key = 'favorites' returning id)
select is(count(*)::integer, 0, 'cannot rename system playlist') from changed;
with removed as (delete from public.playlists where system_key = 'favorites' returning id)
select is(count(*)::integer, 0, 'cannot delete system playlist') from removed;
select throws_ok(
  $$insert into public.playlists(user_id, title, system_key) values (auth.uid(), 'Favorites', 'favorites')$$,
  '42501', null, 'cannot create another system playlist'
);
select lives_ok(
  $$insert into public.playlists(user_id, title) values (auth.uid(), 'Personal')$$,
  'can create a personal playlist'
);
with changed as (update public.playlists set title = 'Renamed' where title = 'Personal' returning id)
select is(count(*)::integer, 1, 'can rename personal playlists') from changed;
with removed as (delete from public.playlists where title = 'Renamed' returning id)
select is(count(*)::integer, 1, 'can delete personal playlists') from removed;
select * from finish();
rollback;
