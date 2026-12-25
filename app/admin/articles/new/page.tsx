'use client';
import { useState } from 'react';
import { ArticleForm } from '@/components/ArticleForm';
import { PageHeader } from '@/components/ui';

export default function NewArticlePage() {
  // The page stays mounted in the background after saving, so the form is reset by changing its key.
  const [round, setRound] = useState(0);
  return (
    <>
      <PageHeader title="مقاله جدید" />
      <ArticleForm key={round} onCreated={() => setRound((n) => n + 1)} />
    </>
  );
}
