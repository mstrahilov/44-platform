-- Read-only follow-up for the Talia and TELLALI clusters in the first audit.
-- Inspect actual reply records without returning their text.
with events as (
  select id,user_id,created_at,metadata->>'reply_id' as reply_id,
    metadata->>'actor_name' as actor_name,metadata->>'post_id' as post_id
  from public.achievement_events
  where event_type='reply_received'
    and metadata->>'post_id' in (
      '1b839986-8ffd-4d0e-acf3-55b2b2132291',
      '4ee14044-4125-4c52-bd40-d39daa324910'
    )
)
select e.id as notification_id,e.user_id,e.actor_name,e.post_id,e.reply_id,
  e.created_at as notification_at,r.created_at as reply_at,
  r.id is not null as canonical_reply_found,r.author_id,r.parent_reply_id,
  r.entry_id,r.reply_type,
  md5(regexp_replace(trim(coalesce(r.body,'')), '[[:space:]]+', ' ', 'g')) as body_fingerprint,
  char_length(r.body) as body_length
from events e
left join public.content_replies r on r.id::text=e.reply_id
order by e.post_id,e.created_at,e.id;
