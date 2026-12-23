-- Owner review required. This permanently deletes only the 49 notification
-- events in the supplied audit, plus cascading delivery rows. It never deletes
-- posts, replies, messages or achievements. Run in the SQL editor as an
-- administrative role after reviewing the read-only audit and taking a backup.
-- If the audited set changed, the fingerprint check aborts the transaction.
begin isolation level serializable;
set local lock_timeout = '3s';

create temporary table reviewed_notification_orphans on commit drop as
select e.id, e.user_id,
  (
    e.event_type in ('reply_received','mention_received','like_received','message_received')
    and e.metadata->>'actor_user_id' is not null
    and not exists (
      select 1 from public.profiles p
      where p.id::text=e.metadata->>'actor_user_id' and p.deletion_requested_at is null
    )
  ) as missing_actor,
  (
    e.event_type in ('reply_received','mention_received')
    and nullif(e.metadata->>'reply_id','') is not null
    and not exists (
      select 1 from public.content_replies r where r.id::text=e.metadata->>'reply_id'
    )
    and not exists (
      select 1 from public.post_replies r where r.id::text=e.metadata->>'reply_id'
    )
  ) as missing_reply
from public.achievement_events e
where e.event_type in ('reply_received','mention_received','like_received','message_received');

delete from reviewed_notification_orphans
where not coalesce(missing_actor,false) and not coalesce(missing_reply,false);

do $$
declare
  total integer;
  actors integer;
  replies integer;
  fingerprint text;
  ids text[];
  removed integer;
begin
  select count(*)::integer,
    count(*) filter (where missing_actor)::integer,
    count(*) filter (where missing_reply)::integer,
    md5(string_agg(id::text,',' order by id::text)),
    array_agg(id::text)
  into total,actors,replies,fingerprint,ids
  from reviewed_notification_orphans;

  if total <> 49 or actors <> 42 or replies <> 22
     or fingerprint is distinct from 'b7b33870045fe18bcc95220ebf778083' then
    raise exception 'Audit changed (total %, actors %, replies %, fingerprint %). Re-audit first.',
      total,actors,replies,fingerprint;
  end if;

  update public.user_notification_state s
  set seen_notification_ids = array(
        select v from unnest(s.seen_notification_ids) with ordinality as x(v,n)
        where not (v = any(ids)) order by n
      ),
      hidden_notification_ids = array(
        select v from unnest(s.hidden_notification_ids) with ordinality as x(v,n)
        where not (v = any(ids)) order by n
      )
  where s.seen_notification_ids && ids or s.hidden_notification_ids && ids;

  delete from public.achievement_events e
  using reviewed_notification_orphans o
  where e.id=o.id and e.user_id=o.user_id;
  get diagnostics removed = row_count;
  if removed <> total then
    raise exception 'Unexpected deletion count. Rolling back.';
  end if;
end $$;
commit;
