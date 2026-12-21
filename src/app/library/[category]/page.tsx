import { notFound, redirect } from 'next/navigation';
import { isLibraryCategory } from '@/lib/libraryRoutes';

export const dynamic = 'force-dynamic';

export default async function LibraryCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!isLibraryCategory(category) || category === 'all') notFound();
  redirect('/library');
}
