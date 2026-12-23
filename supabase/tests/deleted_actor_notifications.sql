begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users(id,email,raw_user_meta_data) values
  ('d3110000-0000-4000-8000-000000000001','recipient-notice@example.test','{"username":"NoticeRecipient","display_name":"Notice Recipient","country_code":"US"}'),
  ('d3110000-0000-4000-8000-000000000002','actor-notice@example.test','{"username":"NoticeActor","display_name":"Notice Actor","country_code":"US"}'),
  ('d3110000-0000-4000-8000-000000000003','actor-hard-notice@example.test','{"username":"NoticeHardActor","display_name":"Notice Hard Actor","country_code":"US"}');

insert into public.achievement_events(user_id,event_type,metadata) values
  ('d3110000-0000-4000-8000-000000000001','reply_received','{"actor_user_id":"d3110000-0000-4000-8000-000000000002"}'),
  ('d3110000-0000-4000-8000-000000000001','like_received','{"actor_user_id":"d3110000-0000-4000-8000-000000000003"}'),
  ('d3110000-0000-4000-8000-000000000001','creator_access_granted','{}');
select is((select count(*)::integer from public.achievement_events where user_id='d3110000-0000-4000-8000-000000000001'),3,'active actor and system events are retained');

update public.profiles set deletion_requested_at=now() where id='d3110000-0000-4000-8000-000000000002';
select is((select count(*)::integer from public.achievement_events where user_id='d3110000-0000-4000-8000-000000000001' and event_type='reply_received'),0,'anonymized actor notifications are removed');
insert into public.achievement_events(user_id,event_type,metadata) values
  ('d3110000-0000-4000-8000-000000000001','mention_received','{"actor_user_id":"d3110000-0000-4000-8000-000000000002"}'),
  ('d3110000-0000-4000-8000-000000000001','message_received','{"actor_user_id":"d3110000-0000-4000-8000-000000000099"}');
select is((select count(*)::integer from public.achievement_events where user_id='d3110000-0000-4000-8000-000000000001' and event_type in ('mention_received','message_received')),0,'deleted and missing actors cannot create notifications');

delete from auth.users where id='d3110000-0000-4000-8000-000000000003';
select is((select count(*)::integer from public.achievement_events where user_id='d3110000-0000-4000-8000-000000000001' and event_type='like_received'),0,'hard-deleted actor notifications are removed');
select is((select count(*)::integer from public.achievement_events where user_id='d3110000-0000-4000-8000-000000000001' and event_type='creator_access_granted'),1,'system notifications are unaffected');
select is((select count(*)::integer from public.achievement_events where user_id='d3110000-0000-4000-8000-000000000001'),1,'only unrelated notifications remain');
select * from finish();
rollback;
