import { COUNTRIES, currencyForCountry } from '@/lib/marketPreferences';
import { processEmailOutbox } from '@/lib/server/email';
import { getSignupTerms, issueSignupTermsTicket, signupAuthClient } from '@/lib/server/signupTerms';
import { getAppPathUrl } from '@/lib/siteUrl';
import { isValidUsername } from '@/lib/usernames';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type SignupBody = {
  email?: unknown;
  password?: unknown;
  displayName?: unknown;
  username?: unknown;
  countryCode?: unknown;
  creatorAccountRequested?: unknown;
  termsAccepted?: unknown;
  termsVersion?: unknown;
};

const headers = { 'Cache-Control': 'no-store' };
const staleTerms = () => Response.json({
  error: 'The Terms of Service have changed. Review the current version and accept it to continue.',
  code: 'signup_terms_stale',
}, { status: 409, headers });

export async function POST(request: Request) {
  try {
    const body = await request.json() as SignupBody;
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const displayName = String(body.displayName ?? '').trim();
    const username = String(body.username ?? '').trim();
    const countryCode = String(body.countryCode ?? '').trim().toUpperCase();
    const creatorAccountRequested = body.creatorAccountRequested === true;
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 320) return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
    if (password.length < 8 || password.length > 1_024) return Response.json({ error: 'Use at least 8 characters for your password.' }, { status: 400 });
    if (!displayName || displayName.length > 80) return Response.json({ error: 'Enter your name to create your account.' }, { status: 400 });
    if (!isValidUsername(username)) return Response.json({ error: 'Use 3–32 letters, numbers, or underscores for your username.' }, { status: 400 });
    if (!COUNTRIES.some(country => country.code === countryCode)) return Response.json({ error: 'Choose the country where you live.' }, { status: 400 });
    const currencyCode = currencyForCountry(countryCode);
    const auth = signupAuthClient();
    const terms = await getSignupTerms(auth);
    const isLegacySignup = body.termsAccepted === undefined && body.termsVersion === undefined;
    if (isLegacySignup && terms.enforcement_enabled) {
      return Response.json({
        error: `Update 44OS or create your account at ${getAppPathUrl('/login')} and then sign in.`,
        code: 'unsupported_client',
      }, { status: 426, headers });
    }

    let signupTicket: string | null = null;
    if (!isLegacySignup) {
      if (body.termsAccepted !== true || typeof body.termsVersion !== 'string') {
        return Response.json({
          error: 'Agree to the Terms of Service to create an account.',
          code: 'signup_terms_required',
        }, { status: 422, headers });
      }
      if (body.termsVersion !== terms.version) return staleTerms();
      signupTicket = await issueSignupTermsTicket(email, terms.version);
      if (!signupTicket) return staleTerms();
    }

    const result = await auth.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: getAppPathUrl('/profile/edit'),
        data: {
          display_name: displayName,
          name: displayName,
          username,
          country_code: countryCode,
          currency_code: currencyCode,
          creator_account_requested: creatorAccountRequested,
          ...(signupTicket ? { signup_terms_ticket: signupTicket } : {}),
        },
      },
    });
    if (result.error) {
      if (signupTicket && (result.error.status ?? 0) >= 500 && (await getSignupTerms(auth)).version !== terms.version) {
        return staleTerms();
      }
      return Response.json({ error: result.error.message }, { status: result.error.status || 400, headers });
    }

    // The database has already committed an idempotent Admin notification.
    // Delivery is best effort and can never turn a successful signup into a
    // failed account; the durable outbox and scheduled worker retain retries.
    await processEmailOutbox(5).catch(() => undefined);
    return Response.json({
      userId: result.data.user?.id ?? null,
      creatorAccountRequested,
      session: result.data.session ? {
        accessToken: result.data.session.access_token,
        refreshToken: result.data.session.refresh_token,
      } : null,
    }, { status: 201, headers });
  } catch {
    return Response.json({ error: 'Account creation is temporarily unavailable.' }, { status: 503, headers });
  }
}
