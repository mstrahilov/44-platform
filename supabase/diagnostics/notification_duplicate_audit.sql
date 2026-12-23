-- Read-only. Run in the Supabase SQL editor before applying cleanup.
-- One result set, with no notification body text.
with keyed as (
  select id,user_id,event_type,created_at,metadata,
    case
      when event_type='reply_received' and nullif(metadata->>'reply_id','') is not null
        then 'reply/'||(metadata->>'reply_id')
      when event_type='mention_received' and nullif(metadata->>'reply_id','') is not null
        then 'mention-reply/'||(metadata->>'reply_id')
      when event_type='mention_received' and metadata->>'source_kind'='post'
        and nullif(metadata->>'post_id','') is not null then 'mention-post/'||(metadata->>'post_id')
      when event_type='like_received' and nullif(metadata->>'post_id','') is not null
        and nullif(metadata->>'actor_user_id','') is not null
        then 'like/'||(metadata->>'post_id')||'/'||(metadata->>'actor_user_id')
          ||'/'||extract(epoch from created_at)::text
      when event_type='message_received' and nullif(metadata->>'message_id','') is not null
        then 'message/'||(metadata->>'message_id')
    end as source_key
  from public.achievement_events
), inventory as (
  select event_type,count(*) as total,
    count(*) filter (where source_key is null) as without_source_key
  from keyed group by event_type
), confirmed as (
  select user_id,event_type,source_key,count(*) as copies,
    array_agg(id order by created_at,id) as event_ids
  from keyed where source_key is not null
  group by user_id,event_type,source_key having count(*)>1
), candidates as (
  -- Same actor and destination can represent different legitimate actions.
  select user_id,event_type,metadata->>'actor_user_id' as actor_id,
    max(metadata->>'actor_name') as actor_name,
    coalesce(metadata->>'post_id',metadata->>'conversation_id') as destination_id,
    count(*) as copies, array_agg(id order by created_at,id) as event_ids,
    array_agg(metadata->>'reply_id' order by created_at,id) as reply_ids,
    array_agg(metadata->>'message_id' order by created_at,id) as message_ids,
    min(created_at) as first_at,max(created_at) as last_at
  from keyed
  where event_type in ('reply_received','mention_received','like_received','message_received')
    and metadata->>'actor_user_id' is not null
    and coalesce(metadata->>'post_id',metadata->>'conversation_id') is not null
  group by user_id,event_type,metadata->>'actor_user_id',
    coalesce(metadata->>'post_id',metadata->>'conversation_id')
  having count(*)>1
), triggers as (
  select c.relname as table_name,t.tgname as trigger_name,t.tgenabled as enabled,
    pg_get_triggerdef(t.oid) as definition
  from pg_trigger t join pg_class c on c.oid=t.tgrelid
  join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and not t.tgisinternal
    and c.relname in ('posts','post_replies','post_likes','content_entries',
      'content_replies','content_entry_reactions','messages','achievement_events')
)
select '1_inventory' as section,to_jsonb(i) as details from inventory i
union all
select '2_confirmed_duplicates',to_jsonb(c) from confirmed c
union all
select '3_candidates_review_only',to_jsonb(c) from candidates c
union all
select '4_deployed_triggers',to_jsonb(t) from triggers t
union all
select '5_other_sources',jsonb_build_object('source','creator_seller_notifications','rows',count(*))
from public.creator_seller_notifications
union all
select '5_other_sources',jsonb_build_object('source','item_submission_notification_events','event_type',event_type,'rows',count(*))
from public.item_submission_notification_events group by event_type
union all
select '5_other_sources',jsonb_build_object('source','web_push_deliveries','status',status,'rows',count(*))
from public.web_push_deliveries group by status
union all
select '5_other_sources',jsonb_build_object('source','apns_deliveries','status',status,'rows',count(*))
from public.apns_deliveries group by status
order by section;
