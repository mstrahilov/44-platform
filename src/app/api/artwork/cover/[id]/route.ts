import sharp from 'sharp';
import { getPublicArtworkOrigin, isOptimizablePublicArtwork } from '@/lib/publicArtwork';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const noStore = { 'Cache-Control': 'no-store' };

// Only published catalog covers from the configured public bucket are eligible.
// The caller supplies an item ID, never a URL to fetch.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const origin = getPublicArtworkOrigin();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!UUID.test(id) || new URL(request.url).search) return new Response(null, { status: 400, headers: noStore });
  if (!origin || !anonKey) return new Response(null, { status: 503, headers: noStore });

  try {
    const query = new URL('/rest/v1/catalog_items', origin);
    query.search = new URLSearchParams({ select: 'cover_url,hero_url', id: `eq.${id}`, status: 'eq.published', limit: '1' }).toString();
    const record = await fetch(query, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      cache: 'no-store', signal: AbortSignal.timeout(10000), redirect: 'error',
    });
    if (!record.ok) return new Response(null, { status: 502, headers: noStore });
    const rows = await record.json() as Array<{ cover_url: string | null; hero_url: string | null }>;
    const src = rows[0]?.cover_url || rows[0]?.hero_url;
    if (!src || !isOptimizablePublicArtwork(src)) return new Response(null, { status: 404, headers: noStore });

    const image = await fetch(src, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!image.ok || !image.body || !/^image\/(jpeg|png|webp|avif)(?:;|$)/i.test(image.headers.get('content-type') ?? '')
      || Number(image.headers.get('content-length') ?? 0) > MAX_SOURCE_BYTES) {
      await image.body?.cancel();
      return new Response(null, { status: 502, headers: noStore });
    }
    const reader = image.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_SOURCE_BYTES) {
        await reader.cancel();
        return new Response(null, { status: 413, headers: noStore });
      }
      chunks.push(value);
    }
    const thumbnail = await sharp(Buffer.concat(chunks), { limitInputPixels: 40_000_000 })
      .rotate().resize({ width: 600, height: 600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer();
    return new Response(new Uint8Array(thumbnail), {
      headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
    });
  } catch {
    return new Response(null, { status: 502, headers: noStore });
  }
}
