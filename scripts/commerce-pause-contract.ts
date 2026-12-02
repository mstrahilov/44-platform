import assert from 'node:assert/strict';
import { loadEnvConfig } from '@next/env';
import { NextRequest } from 'next/server';

loadEnvConfig(process.cwd());

async function main() {
  const availability = await import('../src/lib/commerceAvailability');
  assert.equal(availability.COMMERCE_PAUSED, true);
  assert.equal(availability.PUBLIC_PURCHASES_AVAILABLE, false);
  assert.equal(availability.PUBLIC_BEAT_PURCHASES_AVAILABLE, false);
  assert.equal(availability.FILE_DOWNLOADS_AVAILABLE, false);
  assert.equal(availability.cartCheckoutUiAvailable([{ offer_id: 'offer', tier_code: 'basic', terms_sha256: 'digest' }]), false);

  const { proxy } = await import('../src/proxy');
  for (const path of ['/cart', '/checkout?checkout=success', '/orders', '/studio/orders', '/studio/payouts', '/studio/earnings', '/studio/onboarding']) {
    const response = proxy(new NextRequest(`http://localhost:3000${path}`));
    assert.equal(response.status, 307, path);
    assert.equal(new URL(response.headers.get('location')!).pathname, path.startsWith('/studio/') ? '/studio' : '/you');
  }
  assert.equal(proxy(new NextRequest('http://localhost:3000/radio')).status, 200);
  assert.equal(proxy(new NextRequest('http://localhost:3000/api/stripe/webhook', { method: 'POST' })).status, 200);

  const { POST } = await import('../src/app/api/checkout/session/route');
  const denied = await POST(new Request('http://localhost/api/checkout/session', { method: 'POST', body: '{}' }));
  assert.equal(denied.status, 503);
  assert.equal((await denied.json()).code, 'commerce_paused');
  const { GET: config } = await import('../src/app/api/checkout/config/route');
  assert.equal((await (await config(new Request('http://localhost/api/checkout/config?requires_beat=true'))).json()).available, false);
  const { GET: download } = await import('../src/app/api/library/audio/[trackId]/route');
  assert.equal((await download(new Request('http://localhost/api/library/audio/test'), { params: Promise.resolve({ trackId: 'test' }) })).status, 403);

  const support = await import('../src/lib/supportArticles');
  for (const slug of ['creator-pricing-sales-and-payouts', 'download-sample-packs-and-files']) assert.equal(support.getSupportArticle(slug), null);
  assert.equal(support.SUPPORT_ARTICLES.some(article => ['orders-payments', 'merch-shipping'].includes(article.category)), false);
  assert.equal(support.searchSupportArticles('payout').length, 0);
  assert.ok(support.getSupportArticle('publish-and-manage-items'));
  assert.ok(support.getSupportArticle('sign-in-help'));

  // Exercise actual save boundaries without writing to Supabase.
  const { supabase } = await import('../src/lib/supabase');
  const publishing = await import('../src/lib/domain/studioPublishing');
  const originalFrom = supabase.from;
  const originalRpc = supabase.rpc;
  let inserted: Record<string, unknown> = {};
  let savedPatch: Record<string, unknown> = {};
  try {
    supabase.from = (() => ({ insert: (payload: Record<string, unknown>) => {
      inserted = payload;
      return { select: () => ({ single: async () => ({ data: { id: 'new-free-item' }, error: null }) }) };
    } })) as unknown as typeof supabase.from;
    const id = await publishing.createStudioItem({ title: 'Recovered paid draft', creator: 'Creator', item_type: 'Single', slug: 'recovered', price_cents: 999, local_price_cents: 499, local_currency: 'EUR', is_free: false, download_purchase_enabled: true });
    assert.equal(id, 'new-free-item');
    assert.equal(inserted.price_cents, 0);
    assert.equal(inserted.is_free, true);
    assert.equal(inserted.download_purchase_enabled, false);
    assert.equal(inserted.local_price_cents, null);
    supabase.rpc = ((_name: string, args: { patch: Record<string, unknown> }) => {
      savedPatch = args.patch;
      return Promise.resolve({ data: null, error: null });
    }) as unknown as typeof supabase.rpc;
    await publishing.updateStudioItem('existing', 'owner', { title: 'New title', price_cents: 0, is_free: true, download_purchase_enabled: false, local_price_cents: null, local_currency: null, market_mode: 'global' });
    assert.equal(savedPatch.title, 'New title');
    for (const key of ['price_cents', 'is_free', 'download_purchase_enabled', 'local_price_cents', 'local_currency', 'market_mode']) assert.equal(key in savedPatch, false, `${key} must retain its database value`);
  } finally {
    supabase.from = originalFrom;
    supabase.rpc = originalRpc;
  }
  console.log('Commerce pause verified: checkout and downloads denied, commerce routes hidden, help filtered, new drafts free, historical edit pricing preserved.');
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
