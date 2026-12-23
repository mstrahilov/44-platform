begin;

create table public.web_notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  mentions boolean not null default true,
  replies boolean not null default true,
  likes boolean not null default true,
  messages boolean not null default true,
  achievements boolean not null default true
);

alter table public.web_notification_preferences enable row level security;
revoke all on public.web_notification_preferences from public, anon, authenticated;
grant select, insert, update on public.web_notification_preferences to authenticated;
grant all on public.web_notification_preferences to service_role;
create policy web_notification_preferences_own on public.web_notification_preferences
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Browser alerts cover the same activity kinds as the Settings controls.
create or replace function public.queue_web_push_delivery()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.event_type not in (
    'reply_received', 'mention_received', 'like_received', 'message_received',
    'creator_access_granted', 'achievement_unlocked'
  ) then return new; end if;

  insert into public.web_push_deliveries(achievement_event_id, subscription_id)
  select new.id, subscription.id
  from public.web_push_subscriptions subscription
  left join public.web_notification_preferences preference on preference.user_id = new.user_id
  where subscription.user_id = new.user_id
    and case new.event_type
      when 'reply_received' then coalesce(preference.replies, true)
      when 'mention_received' then coalesce(preference.mentions, true)
      when 'like_received' then coalesce(preference.likes, true)
      when 'message_received' then coalesce(preference.messages, true)
      when 'achievement_unlocked' then coalesce(preference.achievements, true)
      else true
    end
  on conflict (achievement_event_id, subscription_id) do nothing;
  return new;
end;
$$;

commit;
