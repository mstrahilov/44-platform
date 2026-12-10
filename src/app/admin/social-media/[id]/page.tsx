import { Suspense } from 'react';
import AdminSocialMediaDetailApp from '@/components/admin/AdminSocialMediaDetailApp';

export default async function AdminSocialMediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense><AdminSocialMediaDetailApp itemId={id} /></Suspense>;
}
