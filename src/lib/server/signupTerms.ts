import { randomBytes } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getAppPathUrl } from '@/lib/siteUrl';
import type { Database } from '@/lib/database.types';

type TermsState = { version: string; enforcement_enabled: boolean };

export function signupAuthClient(key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !key) throw new Error('Signup is not configured.');
  return createClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getSignupTerms(client: SupabaseClient<Database> = signupAuthClient()): Promise<TermsState> {
  const { data, error } = await client.rpc('get_signup_terms').single();
  if (error || !data) throw new Error('Signup terms are unavailable.');
  return data;
}

export function signupTermsDocument(version: string) {
  const termsPath = `/legal/terms/${version}`;
  return {
    version,
    termsPath,
    termsURL: getAppPathUrl(termsPath),
    privacyURL: getAppPathUrl('/legal/privacy'),
  };
}

export async function issueSignupTermsTicket(email: string, version: string) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Signup terms issuance is not configured.');
  const token = randomBytes(32).toString('hex');
  const { data, error } = await signupAuthClient(key).rpc('issue_signup_terms_ticket', {
    p_token: token, p_email: email, p_version: version,
  });
  if (error) throw new Error('Signup terms ticket could not be issued.');
  return data === true ? token : null;
}
