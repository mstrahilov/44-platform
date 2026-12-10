import { Suspense } from 'react';
import AdminSocialMediaDetailApp from '@/components/admin/AdminSocialMediaDetailApp';

export default async function AdminSocialMediaDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const query = await searchParams;
  const returnParams = new URLSearchParams();
  for (const key of ['q', 'creator']) {
    const value = query[key];
    if (typeof value === 'string' && value) returnParams.set(key, value);
  }
  const returnHref = `/admin/social-media${returnParams.toString() ? `?${returnParams.toString()}` : ''}`;
  return <Suspense><AdminSocialMediaDetailApp itemId={id} returnHref={returnHref} /></Suspense>;
}
