-- Retire Left Your Mark for all releases and members. Keep unrelated reviews
-- and achievements intact. Apply as one migration in the Supabase SQL editor.
begin;

create temporary table retired_review_items on commit drop as
select distinct item_id from public.item_achievements
where code = 'left_your_mark' or trigger_type = 'review_created';

-- Remove references that otherwise survive deletion or restrict it.
delete from public.achievement_events
where achievement_id in (select id from public.item_achievements where code = 'left_your_mark' or trigger_type = 'review_created')
   or (event_type = 'achievement_unlocked' and metadata->>'achievement_code' = 'left_your_mark');

delete from public.interactive_events
where definition_id in (
  select d.id from public.interactive_event_definitions d
  join public.item_achievements a on a.id = d.achievement_id
  where a.code = 'left_your_mark' or a.trigger_type = 'review_created'
);
delete from public.interactive_event_definitions
where achievement_id in (select id from public.item_achievements where code = 'left_your_mark' or trigger_type = 'review_created');

delete from public.item_submission_achievements
where code = 'left_your_mark' or trigger_type = 'review_created';

-- User unlocks cascade from item_achievements. Trophy evaluation counts the
-- remaining item achievements, so it no longer requires the retired one.
delete from public.item_achievements
where code = 'left_your_mark' or trigger_type = 'review_created';
delete from public.achievement_templates
where code = 'left_your_mark' or trigger_type = 'review_created';

-- Award Trophy to members who now satisfy every remaining requirement.
do $$
declare candidate record;
begin
  for candidate in
    select distinct unlocked.user_id, trophy.item_id, trophy.id
    from public.item_achievements trophy
    join retired_review_items affected on affected.item_id = trophy.item_id
    join public.user_achievements unlocked on unlocked.item_id = trophy.item_id
    where trophy.code = 'overachiever'
      and not exists (select 1 from public.user_achievements earned
        where earned.user_id = unlocked.user_id and earned.achievement_id = trophy.id)
      and exists (select 1 from public.item_achievements required
        where required.item_id = trophy.item_id and required.code <> 'overachiever')
      and not exists (
        select 1 from public.item_achievements required
        where required.item_id = trophy.item_id and required.code <> 'overachiever'
          and not exists (select 1 from public.user_achievements earned
            where earned.user_id = unlocked.user_id and earned.achievement_id = required.id)
      )
  loop
    perform public.issue_item_achievement(candidate.user_id, candidate.item_id, candidate.id,
      '{"source":"review_achievement_retirement"}'::jsonb);
  end loop;
end;
$$;

-- Prevent older clients and pending submissions from recreating the rule.
alter table public.item_achievements add constraint no_review_achievement
  check (code <> 'left_your_mark' and trigger_type <> 'review_created');
alter table public.achievement_templates add constraint no_review_achievement_template
  check (code <> 'left_your_mark' and trigger_type <> 'review_created');
alter table public.item_submission_achievements add constraint no_review_achievement_submission
  check (code <> 'left_your_mark' and trigger_type <> 'review_created');

create or replace function public.sync_managed_item_achievements(target_item_id uuid, achievement_rows jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.can_manage_item(target_item_id) then
    raise exception 'Item not found or not editable.' using errcode = '42501';
  end if;
  if jsonb_typeof(coalesce(achievement_rows, '[]'::jsonb)) <> 'array' then
    raise exception 'Achievement rows must be an array.' using errcode = '22023';
  end if;

  insert into public.item_achievements (
    item_id, code, title, description, trigger_type, trigger_config,
    reward_item_id, reward_config, points, icon, sort_order, is_secret
  )
  select target_item_id, row.code, row.title, row.description, row.trigger_type,
    coalesce(row.trigger_config, '{}'::jsonb), row.reward_item_id,
    coalesce(row.reward_config, '{}'::jsonb), coalesce(row.points, 0),
    row.icon, coalesce(row.sort_order, 0), coalesce(row.is_secret, false)
  from jsonb_to_recordset(coalesce(achievement_rows, '[]'::jsonb)) as row(
    code text, title text, description text, trigger_type text, trigger_config jsonb,
    reward_item_id uuid, reward_config jsonb, points integer, icon text,
    sort_order integer, is_secret boolean
  )
  where row.code in ('no_skips', 'nightbird', 'heavy_rotation',
    'joined_the_orbit', 'signal_boost', 'overachiever')
    and row.trigger_type <> 'review_created'
  on conflict (item_id, code) do update set
    title = excluded.title, description = excluded.description, trigger_type = excluded.trigger_type,
    trigger_config = excluded.trigger_config, reward_item_id = excluded.reward_item_id,
    reward_config = excluded.reward_config, points = excluded.points, icon = excluded.icon,
    sort_order = excluded.sort_order, is_secret = excluded.is_secret;

  delete from public.item_achievements achievement
  where achievement.item_id = target_item_id and (
    achievement.code = 'front_to_back' or (
      not exists (select 1 from public.user_achievements unlocked where unlocked.achievement_id = achievement.id)
      and not exists (select 1 from jsonb_array_elements(coalesce(achievement_rows, '[]'::jsonb)) selected
        where selected->>'code' = achievement.code)
    )
  );
end;
$$;
revoke all on function public.sync_managed_item_achievements(uuid, jsonb) from public, anon;
grant execute on function public.sync_managed_item_achievements(uuid, jsonb) to authenticated, service_role;

-- The evaluator no longer accepts a review trigger.
create or replace function public.evaluate_item_achievements(
  target_item_id uuid, requested_trigger_type text, target_session_id uuid default null,
  client_context jsonb default '{}'
) returns table(id uuid, code text, title text, description text, trigger_type text, icon text)
language plpgsql security definer set search_path=public as $$
declare active_user uuid := auth.uid();
declare eligible boolean := false;
declare playable_count integer := 0;
declare completed_count integer := 0;
declare local_hour integer;
declare timezone_offset integer;
declare achievement_row public.item_achievements;
declare overachiever_row public.item_achievements;
declare newly_unlocked uuid[] := array[]::uuid[];
begin
  if active_user is null then raise exception 'authentication required'; end if;
  if not public.has_item_entitlement(active_user,target_item_id,'library_access') then raise exception 'Library access required'; end if;
  if target_session_id is not null then
    select count(*)::integer into playable_count from public.tracks where item_id=target_item_id and audio_url is not null;
    select count(distinct track_id)::integer into completed_count from public.achievement_playback_signals
    where user_id=active_user and item_id=target_item_id and session_id=target_session_id and signal_type='track_completed';
    if playable_count>0 and completed_count=playable_count then
      insert into public.achievement_playback_signals(user_id,item_id,session_id,signal_type,metadata)
      values(active_user,target_item_id,target_session_id,'release_completed',coalesce(client_context,'{}')) on conflict do nothing;
    end if;
  end if;
  eligible := case requested_trigger_type
    when 'all_tracks_listened' then target_session_id is not null and playable_count>0 and completed_count=playable_count
    when 'album_no_skips' then target_session_id is not null and playable_count>0 and completed_count=playable_count
      and not exists(select 1 from public.achievement_playback_signals where user_id=active_user and item_id=target_item_id and session_id=target_session_id and signal_type='track_skipped')
    when 'release_completed_at_night' then target_session_id is not null and playable_count>0 and completed_count=playable_count
    when 'release_completed_three_sessions' then (
      select count(distinct session_id)>=3 from public.achievement_playback_signals
      where user_id=active_user and item_id=target_item_id and signal_type='release_completed'
    )
    when 'creator_followed_from_product' then exists(
      select 1 from public.catalog_items item join public.profile_follows follow on follow.following_id=item.author_id
      where item.id=target_item_id and follow.follower_id=active_user
    )
    when 'shared_link_opened' then exists(
      select 1 from public.item_share_visits visit where visit.item_id=target_item_id and visit.referrer_id=active_user
    )
    else false
  end;
  if requested_trigger_type='release_completed_at_night' and eligible then
    timezone_offset := greatest(-840,least(840,coalesce((client_context->>'timezone_offset_minutes')::integer,0)));
    local_hour := extract(hour from (now() - make_interval(mins=>timezone_offset)))::integer;
    eligible := local_hour>=22 or local_hour<4;
  end if;
  if eligible then
    for achievement_row in select achievement.* from public.item_achievements achievement
      where achievement.item_id=target_item_id and achievement.trigger_type=requested_trigger_type
    loop
      if public.issue_item_achievement(active_user,target_item_id,achievement_row.id,
        jsonb_build_object('source','trusted_achievement_evaluation') || coalesce(client_context,'{}')) then
        newly_unlocked := array_append(newly_unlocked,achievement_row.id);
      end if;
    end loop;
  end if;
  select achievement.* into overachiever_row from public.item_achievements achievement
  where achievement.item_id=target_item_id and achievement.code='overachiever' limit 1;
  if overachiever_row.id is not null
    and not exists(select 1 from public.user_achievements where user_id=active_user and achievement_id=overachiever_row.id)
    and exists(select 1 from public.item_achievements achievement where achievement.item_id=target_item_id and achievement.code<>'overachiever')
    and not exists(
      select 1 from public.item_achievements required where required.item_id=target_item_id and required.code<>'overachiever'
        and not exists(select 1 from public.user_achievements unlocked where unlocked.user_id=active_user and unlocked.achievement_id=required.id)
    ) then
    if public.issue_item_achievement(active_user,target_item_id,overachiever_row.id,
      jsonb_build_object('source','trusted_overachiever_evaluation','completed_trigger',requested_trigger_type)) then
      newly_unlocked := array_append(newly_unlocked,overachiever_row.id);
    end if;
  end if;
  return query select achievement.id,achievement.code,achievement.title,achievement.description,
    achievement.trigger_type,achievement.icon from public.item_achievements achievement where achievement.id=any(newly_unlocked)
  order by achievement.sort_order;
end;
$$;
revoke execute on function public.evaluate_item_achievements(uuid, text, uuid, jsonb) from public, anon;
grant execute on function public.evaluate_item_achievements(uuid, text, uuid, jsonb) to authenticated, service_role;

commit;
