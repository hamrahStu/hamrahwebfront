'use client';
import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { ArticleForm } from '@/components/ArticleForm';
import { ErrorBox, Loading, PageHeader } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function Edit() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading } = useApi<Obj>(`/admin/articles/${id}`);
  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorBox error={error ?? 'مقاله پیدا نشد'} />;
  return (
    <>
      <PageHeader title="ویرایش مقاله" sub={data.title} />
      {/* key: the form starts from this version of the article, and again after a new load */}
      <ArticleForm key={`${data.id}:${data.updated_at}`} article={data} />
    </>
  );
}

export default function EditArticlePage() {
  return <Suspense fallback={<Loading />}><Edit /></Suspense>;
}
