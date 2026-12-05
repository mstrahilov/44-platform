begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

select is((select version from public.get_signup_terms()), '2026-12-05', 'signup uses the latest versioned document');
select is((select enforcement_enabled from public.get_signup_terms()), false, 'migration starts in compatibility mode');
insert into auth.users(id,email,raw_user_meta_data)
values ('a2300000-0000-0000-0000-000000000001','legacy-terms@example.test','{"username":"termslegacy"}');
select is((select count(*)::integer from legal_data.signup_terms_acceptances), 0, 'compatibility creates no acceptance for a legacy signup');

set local role anon;
select is((select version from public.get_signup_terms()), '2026-12-05', 'public users can read the current version');
select throws_ok($$select public.issue_signup_terms_ticket(repeat('0',64),'terms@example.test','2026-12-05')$$,'42501',null,'public users cannot mint tickets');
reset role;

select is(public.issue_signup_terms_ticket(repeat('1',64),'terms@example.test','2026-08-07'),false,'a stale version cannot issue a ticket');
select ok(public.issue_signup_terms_ticket(repeat('1',64),' TERMS@EXAMPLE.TEST ','2026-12-05'),'the server issues an email-bound ticket');
select ok(public.issue_signup_terms_ticket(repeat('2',64),'expired-terms@example.test','2026-12-05'),'issue the expiry fixture before enforcement');
update legal_data.signup_terms_tickets set expires_at = clock_timestamp() - interval '1 second'
where token_hash=sha256(convert_to(repeat('2',64),'UTF8'));
update legal_data.signup_terms_state set enforcement_enabled = true where singleton;

select throws_ok($$insert into auth.users(id,email,raw_user_meta_data)
  values ('a2300000-0000-0000-0000-000000000002','missing-terms@example.test','{"termsAccepted":true,"termsVersion":"2026-12-05"}')$$,
  '23514','Current Terms of Service acceptance is required.','a direct signup cannot assert acceptance through public metadata');
select throws_ok($$insert into auth.users(id,email,raw_user_meta_data)
  values ('a2300000-0000-0000-0000-000000000003','other-terms@example.test',jsonb_build_object('signup_terms_ticket',repeat('1',64)))$$,
  '23514','Current Terms of Service acceptance is required.','the ticket cannot be used with a different email');
select throws_ok($$insert into auth.users(id,email,raw_user_meta_data)
  values ('a2300000-0000-0000-0000-000000000004','expired-terms@example.test',jsonb_build_object('signup_terms_ticket',repeat('2',64)))$$,
  '23514','Current Terms of Service acceptance is required.','an expired ticket cannot create an account');

insert into auth.users(id,email,raw_user_meta_data)
values ('a2300000-0000-0000-0000-000000000005','terms@example.test',
  jsonb_build_object('signup_terms_ticket',repeat('1',64),'username','termsaccepted','creator_account_requested',true));
set constraints all immediate;
select is((select version from legal_data.signup_terms_acceptances where user_id='a2300000-0000-0000-0000-000000000005'),
  '2026-12-05','the accepted version commits with the Auth row');
select ok((select accepted_at is not null from legal_data.signup_terms_acceptances where user_id='a2300000-0000-0000-0000-000000000005'),'the database supplies the timestamp');
select is((select raw_user_meta_data ? 'signup_terms_ticket' from auth.users where id='a2300000-0000-0000-0000-000000000005'),false,'the raw ticket is stripped from user metadata');
select is((select status from public.creator_access_requests where profile_id='a2300000-0000-0000-0000-000000000005'),'pending','creator onboarding still runs');
select throws_ok($$insert into auth.users(id,email,raw_user_meta_data)
  values ('a2300000-0000-0000-0000-000000000006','terms@example.test',jsonb_build_object('signup_terms_ticket',repeat('1',64)))$$,
  '23514','Current Terms of Service acceptance is required.','a consumed ticket cannot be reused');
select is((select count(*)::integer from legal_data.signup_terms_acceptances),1,'only the valid new signup has a receipt');

select ok(public.issue_signup_terms_ticket(repeat('3',64),'stale-terms@example.test','2026-12-05'),'issue a ticket before a version change');
insert into legal_data.signup_terms_versions(version) values ('2026-12-06');
update legal_data.signup_terms_state set version='2026-12-06' where singleton;
select throws_ok($$insert into auth.users(id,email,raw_user_meta_data)
  values ('a2300000-0000-0000-0000-000000000007','stale-terms@example.test',jsonb_build_object('signup_terms_ticket',repeat('3',64)))$$,
  '23514','Current Terms of Service acceptance is required.','an issued ticket is rejected after the current version changes');
select is((select count(*)::integer from auth.users where id='a2300000-0000-0000-0000-000000000007'),0,'no Auth row was left behind');

select * from finish();
rollback;
