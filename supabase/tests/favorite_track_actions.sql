begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users(id, email, raw_user_meta_data) values
  ('44000000-0000-4000-8000-000000000091', 'favorite-action-owner@example.test', '{"username":"favorite_action_owner"}'),
  ('44000000-0000-4000-8000-000000000092', 'favorite-action-other@example.test', '{"username":"favorite_action_other"}');
insert into public.catalog_items(id, slug, title, creator, item_type, status, author_id, experience_type) values
  ('44000000-0000-4000-8000-000000000093', 'favorite-action-published', 'Favorite Fixture', 'Fixture', 'album', 'published', '44000000-0000-4000-8000-000000000091', 'music'),
  ('44000000-0000-4000-8000-000000000094', 'favorite-action-draft', 'Draft Fixture', 'Fixture', 'album', 'draft', '44000000-0000-4000-8000-000000000091', 'music');
insert into public.tracks(id, item_id, number, title) values
  ('44000000-0000-4000-8000-000000000095', '44000000-0000-4000-8000-000000000093', 1, 'First'),
  ('44000000-0000-4000-8000-000000000096', '44000000-0000-4000-8000-000000000093', 2, 'Second'),
  ('44000000-0000-4000-8000-000000000097', '44000000-0000-4000-8000-000000000094', 1, 'Draft');

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claim.sub', '44000000-0000-4000-8000-000000000091', true);
select lives_ok($$select public.set_favorite_track('44000000-0000-4000-8000-000000000095', true)$$, 'add favorite');
select lives_ok($$select public.set_favorite_track('44000000-0000-4000-8000-000000000095', true)$$, 'repeat add is safe');
select is((select count(*)::integer from public.playlist_tracks where track_id = '44000000-0000-4000-8000-000000000095'), 1, 'only one membership');
select lives_ok($$select public.set_favorite_track('44000000-0000-4000-8000-000000000096', true)$$, 'add second favorite');
select throws_ok($$select public.set_favorite_track('44000000-0000-4000-8000-000000000097', true)$$, 'P0001', 'Only published tracks can be added to a playlist.', 'reject draft track');
select lives_ok($$select public.set_favorite_track('44000000-0000-4000-8000-000000000095', false)$$, 'remove one favorite');
select is((select count(*)::integer from public.playlist_tracks where track_id = '44000000-0000-4000-8000-000000000096'), 1, 'other favorite remains');
select set_config('request.jwt.claim.sub', '44000000-0000-4000-8000-000000000092', true);
select is((select count(*)::integer from public.playlist_tracks where track_id = '44000000-0000-4000-8000-000000000096'), 0, 'other account cannot see membership');
select * from finish();
rollback;
