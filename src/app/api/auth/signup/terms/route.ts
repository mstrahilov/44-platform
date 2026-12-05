import { getSignupTerms, signupTermsDocument } from '@/lib/server/signupTerms';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store' };

export async function GET() {
  try {
    const { version } = await getSignupTerms();
    return Response.json(signupTermsDocument(version), { headers });
  } catch {
    return Response.json({ error: 'Terms are temporarily unavailable.' }, { status: 503, headers });
  }
}
