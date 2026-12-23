-- Retire access to already-archived free books. Preserve catalog and audit history.
-- Abort if the catalog or commerce state differs from the reviewed free-only case.
begin;
lock table public.catalog_items, public.catalog_offers, public.library_entries,
  public.entitlements, public.commerce_order_items in share row exclusive mode;

do $$
begin
  if exists (select 1 from public.catalog_items where experience_type='book'
      and (status <> 'archived' or not is_free or price_cents <> 0)) then
    raise exception 'Book retirement requires archived, free catalog items';
  end if;
  if exists (select 1 from public.commerce_order_items oi
      join public.catalog_items ci on ci.id=oi.item_id where ci.experience_type='book') then
    raise exception 'Book orders exist; review before retiring access';
  end if;
  if exists (select 1 from public.library_entries le
      join public.catalog_items ci on ci.id=le.item_id
      where ci.experience_type='book' and (le.acquisition_type <> 'free'
        or le.user_id not in ('1b902d98-d636-41e4-a7be-dae020240f4c',
          '92e30841-a182-4077-9b58-08ce278ff4f9','9350ba18-691b-4755-841f-15bd4c226b17'))) then
    raise exception 'Unreviewed book Library entries exist';
  end if;
  if exists (select 1 from public.entitlements e
      join public.catalog_items ci on ci.id=e.item_id
      where ci.experience_type='book' and e.status='active'
        and (e.source_type not in ('free_offer','legacy_library')
          or e.user_id not in ('1b902d98-d636-41e4-a7be-dae020240f4c',
            '92e30841-a182-4077-9b58-08ce278ff4f9','9350ba18-691b-4755-841f-15bd4c226b17'))) then
    raise exception 'Book access has a source requiring manual review';
  end if;
end $$;

with revoked as (
  update public.entitlements e set status='revoked', revoked_at=now()
  from public.catalog_items ci
  where ci.id=e.item_id and ci.experience_type='book' and e.status='active'
  returning e.id,e.user_id,e.item_id,e.entitlement_type,e.source_type,e.source_id
)
insert into public.entitlement_events
  (entitlement_id,user_id,item_id,entitlement_type,operation,source_type,source_id,reason)
select id,user_id,item_id,entitlement_type,'revoke',source_type,source_id,
  'Free book access retired' from revoked;

delete from public.library_entries le using public.catalog_items ci
where ci.id=le.item_id and ci.experience_type='book' and le.acquisition_type='free';

update public.catalog_offers o set status='archived'
from public.catalog_items ci
where ci.id=o.item_id and ci.experience_type='book' and o.status='active';
commit;
