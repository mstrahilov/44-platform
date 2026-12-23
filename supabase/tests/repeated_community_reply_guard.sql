begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users(id,email,raw_user_meta_data) values
  ('d3230000-0000-4000-8000-000000000001','guard-author@example.test','{"username":"GuardAuthor","display_name":"Guard Author","country_code":"US"}'),
  ('d3230000-0000-4000-8000-000000000002','guard-replier@example.test','{"username":"GuardReplier","display_name":"Guard Replier","country_code":"US"}');
insert into public.content_entries(id,content_type,author_id,title) values
  ('d3230000-0000-4000-8000-000000000003','discussion','d3230000-0000-4000-8000-000000000001','Guard test');
insert into public.content_replies(id,entry_id,author_id,body,created_at) values
  ('d3230000-0000-4000-8000-000000000004','d3230000-0000-4000-8000-000000000003','d3230000-0000-4000-8000-000000000002','Same reply','2026-12-22 12:00:05+00');

select throws_ok($$insert into public.content_replies(entry_id,author_id,body,created_at)
  values ('d3230000-0000-4000-8000-000000000003','d3230000-0000-4000-8000-000000000002','Same  reply','2026-12-22 12:00:00+00')$$,
  '23505','This reply was already posted. Please refresh the conversation.','earlier transaction timestamp is also protected');
select throws_ok($$insert into public.content_replies(entry_id,author_id,body,created_at)
  values ('d3230000-0000-4000-8000-000000000003','d3230000-0000-4000-8000-000000000002','Same reply','2026-12-22 12:00:09+00')$$,
  '23505','This reply was already posted. Please refresh the conversation.','later duplicate is protected');
select lives_ok($$insert into public.content_replies(entry_id,author_id,body,created_at)
  values ('d3230000-0000-4000-8000-000000000003','d3230000-0000-4000-8000-000000000002','Different reply','2026-12-22 12:00:05+00')$$,'different text is allowed');
select lives_ok($$insert into public.content_replies(entry_id,author_id,parent_reply_id,body,created_at)
  values ('d3230000-0000-4000-8000-000000000003','d3230000-0000-4000-8000-000000000002','d3230000-0000-4000-8000-000000000004','Same reply','2026-12-22 12:00:05+00')$$,'different parent is allowed');
select lives_ok($$insert into public.content_replies(entry_id,author_id,body,created_at)
  values ('d3230000-0000-4000-8000-000000000003','d3230000-0000-4000-8000-000000000002','Same reply','2026-12-22 12:00:20+00')$$,'later intentional repeat is allowed');
select * from finish();
rollback;
