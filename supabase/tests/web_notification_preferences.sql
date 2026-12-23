begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users(id,email,raw_user_meta_data) values
  ('a2500000-0000-4000-8000-000000000001','web-pref-one@example.test','{"username":"WebPrefOne","display_name":"Web Pref One","country_code":"US"}'),
  ('a2500000-0000-4000-8000-000000000002','web-pref-two@example.test','{"username":"WebPrefTwo","display_name":"Web Pref Two","country_code":"US"}');

set local role service_role;
select set_config('request.jwt.claim.role','service_role',true);
insert into public.web_push_subscriptions(id,user_id,endpoint,p256dh,auth) values
  ('a2510000-0000-4000-8000-000000000001','a2500000-0000-4000-8000-000000000001','https://push.example.test/pref','test-key','test-auth');

set local role authenticated;
select set_config('request.jwt.claim.role','authenticated',true);
select set_config('request.jwt.claim.sub','a2500000-0000-4000-8000-000000000001',true);
insert into public.web_notification_preferences(user_id,replies) values
  ('a2500000-0000-4000-8000-000000000001',false);
select throws_ok($$insert into public.web_notification_preferences(user_id) values ('a2500000-0000-4000-8000-000000000002')$$,
  '42501',null,'members cannot change another member’s preferences');

set local role service_role;
select set_config('request.jwt.claim.role','service_role',true);
insert into public.achievement_events(user_id,event_type,metadata) values
  ('a2500000-0000-4000-8000-000000000001','reply_received','{"reply_id":"a2520000-0000-4000-8000-000000000001"}'),
  ('a2500000-0000-4000-8000-000000000001','like_received','{}');
select is((select count(*)::integer from public.web_push_deliveries d join public.achievement_events e on e.id=d.achievement_event_id
  where e.user_id='a2500000-0000-4000-8000-000000000001' and e.event_type='reply_received'),0,'disabled replies do not queue');
select is((select count(*)::integer from public.web_push_deliveries d join public.achievement_events e on e.id=d.achievement_event_id
  where e.user_id='a2500000-0000-4000-8000-000000000001' and e.event_type='like_received'),1,'enabled likes queue');
select is((select count(*)::integer from public.achievement_events where user_id='a2500000-0000-4000-8000-000000000001' and event_type='reply_received'),1,'disabling push preserves the event');
update public.web_notification_preferences set replies=true where user_id='a2500000-0000-4000-8000-000000000001';
select is((select replies from public.web_notification_preferences where user_id='a2500000-0000-4000-8000-000000000001'),true,'preferences can be reenabled');
select * from finish();
rollback;
