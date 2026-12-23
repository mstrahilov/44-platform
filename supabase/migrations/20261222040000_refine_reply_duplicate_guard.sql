-- Transactions may start in a different order than they acquire the lock.
-- Check both sides of the submitted timestamp to cover either ordering.
begin;
create or replace function public.guard_repeated_community_reply()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  normalized_body text;
  lock_key text;
begin
  if new.reply_type <> 'comment' or new.publication_status <> 'published' then
    return new;
  end if;
  -- Legacy mirror upserts can update an existing ID.
  if exists (select 1 from public.content_replies r where r.id = new.id) then
    return new;
  end if;
  normalized_body := pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(new.body,'')), '[[:space:]]+', ' ', 'g');
  if normalized_body = '' then return new; end if;
  lock_key := new.author_id::text || '/' || new.entry_id::text || '/' ||
    coalesce(new.parent_reply_id::text,'root') || '/' || normalized_body;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(lock_key, 0));
  if exists (
    select 1 from public.content_replies r
    where r.author_id = new.author_id and r.entry_id = new.entry_id
      and r.parent_reply_id is not distinct from new.parent_reply_id
      and r.reply_type = 'comment' and r.publication_status = 'published'
      and r.created_at between new.created_at - interval '10 seconds' and new.created_at + interval '10 seconds'
      and pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(r.body,'')), '[[:space:]]+', ' ', 'g') = normalized_body
  ) then
    raise exception 'This reply was already posted. Please refresh the conversation.'
      using errcode = '23505';
  end if;
  return new;
end;
$$;
revoke all on function public.guard_repeated_community_reply() from public, anon, authenticated;
commit;
