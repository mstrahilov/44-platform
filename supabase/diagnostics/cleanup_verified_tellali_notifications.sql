-- Targeted cleanup only. Review before running in the Supabase SQL editor.
-- Keeps the first notification and leaves all Community replies untouched.
begin;
do $$
declare
  ids uuid[];
  keeper uuid;
  duplicate uuid;
  matched integer;
  bodies integer;
  span interval;
begin
  select array_agg(e.id order by e.created_at,e.id),count(*)::integer,
    count(distinct regexp_replace(trim(r.body),'[[:space:]]+',' ','g'))::integer,
    max(r.created_at)-min(r.created_at)
  into ids,matched,bodies,span
  from public.achievement_events e
  join public.content_replies r on r.id::text=e.metadata->>'reply_id'
  where e.id in (
    '3df01abc-8065-4f35-9adb-580561699647',
    'd7760b50-b69f-4239-8658-78e2f8ecb956',
    '295e0cd5-6f8f-46a7-bd6b-325c4eb65e4e',
    '3bbba30f-58e6-4ab2-b09a-1a7f69e88e1d'
  )
  and e.user_id='1b902d98-d636-41e4-a7be-dae020240f4c'
  and e.event_type='reply_received'
  and r.entry_id='4ee14044-4125-4c52-bd40-d39daa324910'
  and r.author_id='9350ba18-691b-4755-841f-15bd4c226b17'
  and r.parent_reply_id is null and r.reply_type='comment';
  if matched <> 4 or bodies <> 1 or span is null or span > interval '10 seconds' then
    raise exception 'Validation failed. No notifications were deleted.';
  end if;
  keeper := ids[1];
  foreach duplicate in array ids[2:4] loop
    update public.user_notification_state
    set seen_notification_ids=array_replace(seen_notification_ids,duplicate::text,keeper::text),
        hidden_notification_ids=array_replace(hidden_notification_ids,duplicate::text,keeper::text)
    where user_id='1b902d98-d636-41e4-a7be-dae020240f4c';
    delete from public.achievement_events where id=duplicate;
  end loop;
end;
$$;
commit;
