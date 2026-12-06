/**
 * Removes the target user's physical Supabase Storage files.
 *
 * Run before nuke-evntura.sql with:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/nuke-evntura-storage.mjs
 *
 * The service-role key is read only from the environment and is never printed.
 */
import { createClient } from '@supabase/supabase-js';

const TARGET_USER_ID = '82012e64-2cb3-461b-a881-5423cb2e39ad';
const BUCKET = 'uploads';
const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.');
}

// New Supabase `sb_secret_...` keys are opaque API keys, not JWTs. Older
// supabase-js versions put every key into Authorization: Bearer, which makes
// Storage reject an sb_secret key as "Invalid Compact JWS". Send new secret
// keys through the apikey header only; legacy service_role JWTs keep the normal
// client behavior.
const isNewSecretKey = serviceRoleKey.startsWith('sb_secret_');
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  ...(isNewSecretKey
    ? {
        global: {
          fetch: async (input, init = {}) => {
            const headers = new Headers(init.headers);
            headers.delete('Authorization');
            headers.set('apikey', serviceRoleKey);
            return fetch(input, { ...init, headers });
          },
        },
      }
    : {}),
});

// Storage files are grouped by account under these prefixes. Listing through
// the Storage API avoids querying Supabase's internal storage schema directly.
const prefixes = [
  `products/covers/${TARGET_USER_ID}`,
  `profiles/avatars/${TARGET_USER_ID}`,
  `tracks/audio/${TARGET_USER_ID}`,
];

const names = [];
for (const prefix of prefixes) {
  const { data, error } = await supabase.storage.from(BUCKET).list(prefix, {
    limit: 1000,
    offset: 0,
  });
  if (error) throw error;
  for (const file of data ?? []) {
    if (file.name) names.push(`${prefix}/${file.name}`);
  }
}

const uniqueNames = [...new Set(names)];
console.log(`Found ${uniqueNames.length} ${BUCKET} objects owned by ${TARGET_USER_ID}.`);

if (uniqueNames.length === 0) process.exit(0);

for (let i = 0; i < uniqueNames.length; i += 1000) {
  const batch = uniqueNames.slice(i, i + 1000);
  const { error } = await supabase.storage.from(BUCKET).remove(batch);
  if (error) throw error;
  console.log(`Removed ${Math.min(i + batch.length, uniqueNames.length)}/${uniqueNames.length}.`);
}

console.log('Storage cleanup complete.');
