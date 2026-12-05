begin;

create schema if not exists legal_data;
revoke all on schema legal_data from public, anon, authenticated;

create table legal_data.signup_terms_versions (
  version text primary key check (version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
);

create table legal_data.signup_terms_state (
  singleton boolean primary key default true check (singleton),
  version text not null references legal_data.signup_terms_versions(version),
  enforcement_enabled boolean not null default false
);

create table legal_data.signup_terms_tickets (
  token_hash bytea primary key,
  email_hash bytea not null,
  version text not null references legal_data.signup_terms_versions(version),
  expires_at timestamptz not null
);
create index signup_terms_tickets_expiry_idx on legal_data.signup_terms_tickets(expires_at);

create table legal_data.signup_terms_acceptances (
  user_id uuid not null references auth.users(id) on delete cascade deferrable initially deferred,
  version text not null references legal_data.signup_terms_versions(version),
  accepted_at timestamptz not null default clock_timestamp(),
  primary key (user_id, version)
);

alter table legal_data.signup_terms_versions enable row level security;
alter table legal_data.signup_terms_state enable row level security;
alter table legal_data.signup_terms_tickets enable row level security;
alter table legal_data.signup_terms_acceptances enable row level security;

-- Release with both immutable Terms pages. Keep legacy signup available until
-- the supported iOS client can present the current document and collect assent.
insert into legal_data.signup_terms_versions(version) values ('2026-08-07'), ('2026-12-05');
insert into legal_data.signup_terms_state(version) values ('2026-12-05');

create function public.get_signup_terms()
returns table(version text, enforcement_enabled boolean)
language sql stable security definer set search_path = ''
as $$
  select s.version, s.enforcement_enabled from legal_data.signup_terms_state s where s.singleton;
$$;
revoke all on function public.get_signup_terms() from public;
grant execute on function public.get_signup_terms() to anon, authenticated, service_role;

create function public.issue_signup_terms_ticket(p_token text, p_email text, p_version text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare current_version text;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$'
     or p_email is null or length(btrim(p_email)) not between 1 and 320 or p_version is null then
    return false;
  end if;

  select s.version into strict current_version from legal_data.signup_terms_state s
  where s.singleton for share;
  if current_version <> p_version then return false; end if;

  delete from legal_data.signup_terms_tickets where token_hash in (
    select token_hash from legal_data.signup_terms_tickets
    where expires_at <= clock_timestamp() order by expires_at limit 50 for update skip locked
  );
  insert into legal_data.signup_terms_tickets(token_hash, email_hash, version, expires_at)
  values (sha256(convert_to(p_token, 'UTF8')), sha256(convert_to(lower(btrim(p_email)), 'UTF8')),
          p_version, clock_timestamp() + interval '5 minutes');
  return true;
end;
$$;
revoke all on function public.issue_signup_terms_ticket(text,text,text) from public, anon, authenticated;
grant execute on function public.issue_signup_terms_ticket(text,text,text) to service_role;

create function legal_data.record_signup_terms_acceptance()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  state legal_data.signup_terms_state%rowtype;
  signup_ticket text := new.raw_user_meta_data ->> 'signup_terms_ticket';
  accepted_version text;
begin
  select * into strict state from legal_data.signup_terms_state where singleton for share;
  if signup_ticket is null and not state.enforcement_enabled then return new; end if;

  if signup_ticket is not null and signup_ticket ~ '^[0-9a-f]{64}$' then
    delete from legal_data.signup_terms_tickets
    where token_hash = sha256(convert_to(signup_ticket, 'UTF8'))
      and email_hash = sha256(convert_to(lower(btrim(new.email)), 'UTF8'))
      and version = state.version
      and expires_at > clock_timestamp()
    returning version into accepted_version;
  end if;
  if accepted_version is null then
    raise exception 'Current Terms of Service acceptance is required.' using errcode = '23514';
  end if;

  -- The deferred FK lets the receipt and the new Auth row commit atomically.
  insert into legal_data.signup_terms_acceptances(user_id, version) values (new.id, accepted_version);
  new.raw_user_meta_data := new.raw_user_meta_data - 'signup_terms_ticket';
  return new;
end;
$$;
revoke all on function legal_data.record_signup_terms_acceptance() from public, anon, authenticated;

create trigger enforce_signup_terms_acceptance
before insert on auth.users
for each row execute function legal_data.record_signup_terms_acceptance();

commit;
