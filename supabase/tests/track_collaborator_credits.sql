begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users(id,email,raw_user_meta_data) values
 ('a8410000-0000-4000-8000-000000000001','credits-owner@example.test','{"username":"credits_owner"}'),
 ('a8410000-0000-4000-8000-000000000002','credits-creator@example.test','{"username":"credits_creator"}'),
 ('a8410000-0000-4000-8000-000000000003','credits-admin@example.test','{"username":"credits_admin"}'),
 ('a8410000-0000-4000-8000-000000000004','credits-member@example.test','{"username":"credits_member"}');
select set_config('request.jwt.claim.role','service_role',true);
update public.profiles set role='creator',is_published=true where id in
 ('a8410000-0000-4000-8000-000000000001','a8410000-0000-4000-8000-000000000002');
update public.profiles set role='admin',is_published=true,creator_type=null
 where id='a8410000-0000-4000-8000-000000000003';
select set_config('os44.review_apply','1',true);
insert into public.catalog_items(id,slug,title,creator,item_type,status,author_id,experience_type)
 values('a8420000-0000-4000-8000-000000000001','credits-fixture','Credits','Owner','album','draft',
 'a8410000-0000-4000-8000-000000000001','music');
insert into public.tracks(id,item_id,number,title,audio_url,collaborator_ids)
 values('a8430000-0000-4000-8000-000000000001','a8420000-0000-4000-8000-000000000001',1,'Track',
 'https://example.test/original.mp3',array['a8410000-0000-4000-8000-000000000002'::uuid,'a8410000-0000-4000-8000-000000000003'::uuid]);
select ok(public.is_track_collaborator_creator('a8410000-0000-4000-8000-000000000002'),'creator is eligible');
select ok(public.is_track_collaborator_creator('a8410000-0000-4000-8000-000000000003'),'creator admin is eligible');
select ok(not public.is_track_collaborator_creator('a8410000-0000-4000-8000-000000000004'),'member is ineligible');
select throws_ok($$update public.tracks set collaborator_ids=array['a8410000-0000-4000-8000-000000000004'::uuid] where id='a8430000-0000-4000-8000-000000000001'$$,
 '22023',null,'noncreator credits are rejected');
select throws_ok($$update public.tracks set collaborator_ids=array['a8410000-0000-4000-8000-000000000002'::uuid,'a8410000-0000-4000-8000-000000000002'::uuid] where id='a8430000-0000-4000-8000-000000000001'$$,
 '22023',null,'duplicate credits are rejected');
insert into public.item_submissions(id,item_id,submitter_id,submission_kind,policy_version,idempotency_key)
 values('a8440000-0000-4000-8000-000000000001','a8420000-0000-4000-8000-000000000001',
 'a8410000-0000-4000-8000-000000000001','revision','fixture','fixture');
select public.snapshot_item_for_submission('a8440000-0000-4000-8000-000000000001','a8420000-0000-4000-8000-000000000001');
select is((select cardinality(collaborator_ids) from public.item_submission_tracks where submission_id='a8440000-0000-4000-8000-000000000001'),2,'snapshot retains ordered credits');
update public.tracks set collaborator_ids='{}' where id='a8430000-0000-4000-8000-000000000001';
update public.item_submissions set status='approved',decided_at=now(),decided_by='a8410000-0000-4000-8000-000000000003',decision_reason='fixture'
 where id='a8440000-0000-4000-8000-000000000001';
select ok((select cardinality(collaborator_ids)=2 and audio_url='https://example.test/original.mp3' from public.tracks where id='a8430000-0000-4000-8000-000000000001'),'approval restores credits and preserves audio');
select * from finish();
rollback;
