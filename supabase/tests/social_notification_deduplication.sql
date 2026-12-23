begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users(id,email,raw_user_meta_data) values
  ('d3220000-0000-4000-8000-000000000001','dedupe-recipient@example.test','{"username":"DedupeRecipient","display_name":"Dedupe Recipient","country_code":"US"}'),
  ('d3220000-0000-4000-8000-000000000002','dedupe-actor@example.test','{"username":"DedupeActor","display_name":"Dedupe Actor","country_code":"US"}');

insert into public.achievement_events(user_id,event_type,metadata) values
  ('d3220000-0000-4000-8000-000000000001','reply_received','{"reply_id":"reply-one"}'),
  ('d3220000-0000-4000-8000-000000000001','reply_received','{"reply_id":"reply-one"}'),
  ('d3220000-0000-4000-8000-000000000001','reply_received','{"reply_id":"reply-two"}'),
  ('d3220000-0000-4000-8000-000000000001','mention_received','{"reply_id":"reply-one"}'),
  ('d3220000-0000-4000-8000-000000000001','message_received','{"message_id":"message-one"}'),
  ('d3220000-0000-4000-8000-000000000001','message_received','{"message_id":"message-one"}'),
  ('d3220000-0000-4000-8000-000000000001','message_received','{"message_id":"message-two"}'),
  ('d3220000-0000-4000-8000-000000000001','like_received','{"post_id":"post-one","actor_user_id":"d3220000-0000-4000-8000-000000000002"}'),
  ('d3220000-0000-4000-8000-000000000001','like_received','{"post_id":"post-one","actor_user_id":"d3220000-0000-4000-8000-000000000002"}'),
  ('d3220000-0000-4000-8000-000000000001','creator_access_granted','{}'),
  ('d3220000-0000-4000-8000-000000000001','creator_access_granted','{}');

select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='reply_received'),2,'same reply is deduplicated and distinct replies remain');
select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='mention_received'),1,'different notification kinds remain distinct');
select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='message_received'),2,'same message is deduplicated and distinct messages remain');
select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='like_received'),1,'same-transaction likes are deduplicated');
select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='creator_access_granted'),2,'unidentified system events are preserved');
insert into public.achievement_events(user_id,event_type,metadata,created_at) values
  ('d3220000-0000-4000-8000-000000000001','like_received','{"post_id":"post-one","actor_user_id":"d3220000-0000-4000-8000-000000000002"}','2020-01-01 00:00:00+00'),
  ('d3220000-0000-4000-8000-000000000001','message_received','{"conversation_id":"conversation-one"}',now()),
  ('d3220000-0000-4000-8000-000000000001','message_received','{"conversation_id":"conversation-one"}',now());
select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='like_received'),2,'a later like is a distinct action');
select is((select count(*)::integer from public.achievement_events where user_id='d3220000-0000-4000-8000-000000000001' and event_type='message_received' and metadata->>'message_id' is null),2,'legacy messages without IDs are preserved');
select ok(exists(select 1 from pg_indexes where schemaname='public' and indexname='achievement_events_social_source_unique'),'source uniqueness is indexed');
select * from finish();
rollback;
