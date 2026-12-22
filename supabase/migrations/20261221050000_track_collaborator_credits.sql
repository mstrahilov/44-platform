begin;

-- Credits are ordered profile references. They confer no editing or payment rights.
alter table public.tracks add column collaborator_ids uuid[] not null default '{}';
-- NULL distinguishes snapshots created before this migration.
alter table public.item_submission_tracks add column collaborator_ids uuid[];

-- Both creators and administrators have catalog publishing access.
create function public.is_track_collaborator_creator(target_profile_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = target_profile_id and p.is_published and p.deletion_requested_at is null
      and p.role in ('creator', 'admin')
  );
$$;

revoke all on function public.is_track_collaborator_creator(uuid) from public, anon, authenticated;

create function public.validate_track_collaborator_credits()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.collaborator_ids is not distinct from old.collaborator_ids then
    return new;
  end if;
  if cardinality(new.collaborator_ids) > 50
    or exists (select 1 from unnest(new.collaborator_ids) as c(id) where id is null)
    or (select count(distinct id) from unnest(new.collaborator_ids) as c(id)) <> cardinality(new.collaborator_ids)
    or exists (
      select 1 from unnest(new.collaborator_ids) as c(id)
      where not public.is_track_collaborator_creator(c.id)
    ) then
    raise exception 'Collaborators must be distinct, available creator profiles (maximum 50).' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger validate_track_collaborator_credits
before insert or update of collaborator_ids on public.tracks
for each row execute function public.validate_track_collaborator_credits();

-- The existing review snapshot writer inserts the original seven track fields.
create function public.snapshot_track_collaborator_credits()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  select t.collaborator_ids into new.collaborator_ids from public.tracks t where t.id = new.source_id;
  return new;
end;
$$;
create trigger snapshot_track_collaborator_credits
before insert on public.item_submission_tracks
for each row execute function public.snapshot_track_collaborator_credits();

-- Approval has already applied the track rows when the submission becomes approved.
create function public.apply_approved_track_collaborator_credits()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status = 'pending' and new.status = 'approved' then
    update public.tracks t set collaborator_ids = s.collaborator_ids
    from public.item_submission_tracks s
    where s.submission_id = new.id and s.source_id = t.id
      and t.item_id = new.item_id and s.collaborator_ids is not null;
  end if;
  return new;
end;
$$;
create trigger apply_approved_track_collaborator_credits
after update of status on public.item_submissions
for each row execute function public.apply_approved_track_collaborator_credits();

revoke all on function public.validate_track_collaborator_credits(),
  public.snapshot_track_collaborator_credits(), public.apply_approved_track_collaborator_credits()
  from public, anon, authenticated;
commit;
