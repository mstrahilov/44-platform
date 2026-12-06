-- Single-account cleanup for evntura. Run the full file in the 44OS
-- Supabase SQL Editor as postgres. COMMIT at the end makes deletion permanent.
-- The 95 Storage objects were removed separately through the Storage API.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL os44.review_apply = '1';

CREATE TEMP TABLE _evntura_target (id uuid PRIMARY KEY) ON COMMIT DROP;
INSERT INTO _evntura_target VALUES ('82012e64-2cb3-461b-a881-5423cb2e39ad');

-- Lock and verify the account and its owned catalog rows.
DO $$
DECLARE
  target_id uuid := (SELECT id FROM pg_temp._evntura_target);
BEGIN
  PERFORM 1 FROM auth.users WHERE id = target_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Expected evntura Auth account is missing';
  END IF;

  PERFORM 1 FROM public.profiles
    WHERE id = target_id AND username = 'evntura' AND role = 'creator'
    FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Expected evntura creator profile does not match';
  END IF;

  IF EXISTS (
    SELECT 1 FROM storage.objects
    WHERE owner = target_id OR owner_id = target_id::text
      OR strpos('/' || name || '/', '/' || target_id::text || '/') > 0
  ) THEN
    RAISE EXCEPTION 'Storage objects still match this account. Stop and review their ownership';
  END IF;
END $$;

CREATE TEMP TABLE _evntura_items (id uuid PRIMARY KEY) ON COMMIT DROP;
INSERT INTO _evntura_items
SELECT id FROM public.catalog_items
WHERE author_id = (SELECT id FROM pg_temp._evntura_target)
FOR UPDATE;

-- Check shared records before any deletes. Allow free library access tied to
-- evntura's catalog. Leave orders, paid access and independently authored
-- threads to manual review if the data changes.
DO $$
DECLARE
  target_id uuid := (SELECT id FROM pg_temp._evntura_target);
BEGIN
  IF EXISTS (SELECT 1 FROM public.commerce_orders WHERE buyer_id = target_id)
    OR EXISTS (
      SELECT 1 FROM public.commerce_order_items
      WHERE seller_id = target_id OR item_id IN (SELECT id FROM pg_temp._evntura_items)
    )
    OR EXISTS (
      SELECT 1 FROM public.merch_orders WHERE buyer_id = target_id OR creator_id = target_id
    )
    OR EXISTS (
      SELECT 1 FROM public.merch_order_items WHERE item_id IN (SELECT id FROM pg_temp._evntura_items)
    )
    OR EXISTS (
      SELECT 1 FROM public.entitlements
      WHERE (user_id = target_id AND source_type = 'order')
         OR (user_id <> target_id AND item_id IN (SELECT id FROM pg_temp._evntura_items)
             AND (source_type, entitlement_type) IS DISTINCT FROM ('free_offer', 'library_access'))
    )
  THEN
    RAISE EXCEPTION 'An order or unexpected access grant matches this cleanup. Stop and review';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.content_entries
    WHERE item_id IN (SELECT id FROM pg_temp._evntura_items)
      AND author_id IS DISTINCT FROM target_id
  ) OR EXISTS (
    SELECT 1 FROM public.content_replies child
    JOIN public.content_replies parent ON parent.id = child.parent_reply_id
    JOIN public.content_entries entry ON entry.id = parent.entry_id
    WHERE parent.author_id = target_id AND child.author_id IS DISTINCT FROM target_id
      AND entry.author_id IS DISTINCT FROM target_id
  ) THEN
    RAISE EXCEPTION 'An independently authored post or reply needs review before cleanup';
  END IF;
END $$;

-- Remove the specific protected rows before any parent deletes can reach them.
-- Change only the named immutable triggers and preserve their original modes.
DO $$
DECLARE
  audit_trigger record;
  trigger_mode text;
  target_id uuid := (SELECT id FROM pg_temp._evntura_target);
BEGIN
  FOR audit_trigger IN
    SELECT * FROM (VALUES
      ('admin_item_lifecycle_events', 'admin_item_lifecycle_events_immutable', 'item_id IN (SELECT id FROM pg_temp._evntura_items)'),
      ('item_rights_attestations', 'item_rights_attestations_immutable', 'item_id IN (SELECT id FROM pg_temp._evntura_items)'),
      ('admin_profile_role_events', 'admin_profile_role_events_immutable', 'profile_id = $1'),
      ('creator_paid_sales_access_events', 'creator_paid_sales_access_events_immutable', 'creator_id = $1'),
      ('creator_seller_notifications', 'creator_seller_notifications_immutable', 'creator_id = $1')
    ) AS audit(table_name, trigger_name, row_filter)
  LOOP
    EXECUTE format('LOCK TABLE public.%I IN SHARE ROW EXCLUSIVE MODE', audit_trigger.table_name);
    SELECT t.tgenabled::text INTO STRICT trigger_mode
      FROM pg_trigger t
      WHERE t.tgrelid = format('public.%I', audit_trigger.table_name)::regclass
        AND t.tgname = audit_trigger.trigger_name AND NOT t.tgisinternal;

    IF trigger_mode <> 'D' THEN
      EXECUTE format('ALTER TABLE public.%I DISABLE TRIGGER %I',
        audit_trigger.table_name, audit_trigger.trigger_name);
    END IF;

    EXECUTE format('DELETE FROM public.%I WHERE %s',
      audit_trigger.table_name, audit_trigger.row_filter) USING target_id;

    IF trigger_mode <> 'D' THEN
      EXECUTE format('ALTER TABLE public.%I %s TRIGGER %I', audit_trigger.table_name,
        CASE trigger_mode WHEN 'A' THEN 'ENABLE ALWAYS' WHEN 'R' THEN 'ENABLE REPLICA' ELSE 'ENABLE' END,
        audit_trigger.trigger_name);
    END IF;
  END LOOP;
END $$;

-- Entitlement history restricts deletion of both the item and its access row.
DELETE FROM public.entitlement_events
WHERE user_id = (SELECT id FROM pg_temp._evntura_target)
   OR item_id IN (SELECT id FROM pg_temp._evntura_items);

DELETE FROM public.email_outbox_events
WHERE recipient_user_id = (SELECT id FROM pg_temp._evntura_target)
   OR (source_kind = 'account' AND source_id = (SELECT id FROM pg_temp._evntura_target))
   OR (source_kind = 'admin_notification' AND source_id IN (SELECT id FROM pg_temp._evntura_items));

DELETE FROM public.content_entries
WHERE author_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.content_replies
WHERE author_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.posts WHERE author_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.post_replies WHERE author_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.services WHERE author_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.messages WHERE sender_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.creator_videos WHERE creator_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.creator_paid_sales_access WHERE creator_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.creator_seller_onboarding WHERE creator_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM public.item_play_events WHERE user_id = (SELECT id FROM pg_temp._evntura_target);

-- Foreign keys remove the owned items' tracks and item-specific interactions.
-- Other references retain their configured FK behavior, including SET NULL for
-- shared radio entries whose only connection is who added the track.
DELETE FROM public.catalog_items
WHERE id IN (SELECT id FROM pg_temp._evntura_items)
  AND author_id = (SELECT id FROM pg_temp._evntura_target);

-- Keep Auth's configured cascades for managed identities, sessions and MFA.
DELETE FROM auth.flow_state
WHERE user_id = (SELECT id FROM pg_temp._evntura_target)
   OR linking_target_id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM auth.refresh_tokens WHERE user_id = (SELECT id::text FROM pg_temp._evntura_target);
DELETE FROM public.profiles WHERE id = (SELECT id FROM pg_temp._evntura_target);
DELETE FROM auth.users WHERE id = (SELECT id FROM pg_temp._evntura_target);

-- Force deferred checks, then verify the same public UUID columns used in the
-- live inventory. Report any unexpected survivor by table and column.
SET CONSTRAINTS ALL IMMEDIATE;
DO $$
DECLARE
  check_col record;
  target_id uuid := (SELECT id FROM pg_temp._evntura_target);
  item_ids uuid[] := ARRAY(SELECT id FROM pg_temp._evntura_items);
  remaining boolean;
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = target_id) THEN
    RAISE EXCEPTION 'Auth account still exists';
  END IF;

  FOR check_col IN
    SELECT c.table_name, c.column_name
    FROM information_schema.columns c
    JOIN information_schema.tables t USING (table_catalog, table_schema, table_name)
    WHERE c.table_schema = 'public' AND c.udt_name = 'uuid' AND t.table_type = 'BASE TABLE'
    ORDER BY c.table_name, c.column_name
  LOOP
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE %I = ANY($1))',
      check_col.table_name, check_col.column_name)
    INTO remaining USING array_append(item_ids, target_id);

    IF remaining THEN
      RAISE EXCEPTION 'Cleanup verification found a remaining reference in public.%.%',
        check_col.table_name, check_col.column_name;
    END IF;
  END LOOP;
END $$;

SELECT 'evntura' AS deleted_account,
  (SELECT count(*) FROM pg_temp._evntura_items) AS deleted_catalog_items,
  0 AS matching_account_or_catalog_uuid_references_remaining;

COMMIT;
