begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users(id,email,raw_user_meta_data) values
  ('d3240000-0000-4000-8000-000000000001','delete-notice-a@example.test','{"username":"DeleteNoticeA","display_name":"Delete Notice A","country_code":"US"}'),
  ('d3240000-0000-4000-8000-000000000002','delete-notice-b@example.test','{"username":"DeleteNoticeB","display_name":"Delete Notice B","country_code":"US"}');
insert into public.content_entries(id,content_type,author_id,title) values
  ('d3240000-0000-4000-8000-000000000003','discussion','d3240000-0000-4000-8000-000000000001','Delete test'),
  ('d3240000-0000-4000-8000-000000000004','discussion','d3240000-0000-4000-8000-000000000001','Keep test');
insert into public.content_replies(id,entry_id,author_id,body) values
  ('d3240000-0000-4000-8000-000000000005','d3240000-0000-4000-8000-000000000003','d3240000-0000-4000-8000-000000000002','Reply');
insert into public.achievement_events(user_id,event_type,metadata) values
  ('d3240000-0000-4000-8000-000000000002','mention_received','{"post_id":"d3240000-0000-4000-8000-000000000003"}'),
  ('d3240000-0000-4000-8000-000000000001','reply_received','{"post_id":"d3240000-0000-4000-8000-000000000003","reply_id":"d3240000-0000-4000-8000-000000000005"}'),
  ('d3240000-0000-4000-8000-000000000001','like_received','{"post_id":"d3240000-0000-4000-8000-000000000004"}');

delete from public.content_replies where id='d3240000-0000-4000-8000-000000000005';
select is((select count(*)::integer from public.achievement_events where metadata->>'reply_id'='d3240000-0000-4000-8000-000000000005'),0,'deleted reply notifications removed');
select ok(exists(select 1 from public.achievement_events where metadata->>'post_id'='d3240000-0000-4000-8000-000000000003'),'post notification remains until post deletion');
delete from public.content_entries where id='d3240000-0000-4000-8000-000000000003';
select is((select count(*)::integer from public.achievement_events where metadata->>'post_id'='d3240000-0000-4000-8000-000000000003'),0,'deleted post notifications removed');
select ok(exists(select 1 from public.achievement_events where metadata->>'post_id'='d3240000-0000-4000-8000-000000000004'),'unrelated notification retained');
select * from finish();
rollback;
