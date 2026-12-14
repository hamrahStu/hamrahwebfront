'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui';
import { NEXT_KEY } from './LoginForm';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Obj } from '@/lib/types';

/** Creates a draft application (or opens the existing one) and goes to the wizard. */
export function ApplyButton({ programId, term, disabled, label = 'ثبت درخواست', small }: { programId: number; term?: string; disabled?: boolean; label?: string; small?: boolean }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function apply() {
    if (!user) {
      sessionStorage.setItem(NEXT_KEY, `/programs/${programId}`);
      return router.push('/login');
    }
    if (user.role === 'admin') { setError('مدیران نمی‌توانند درخواست ثبت کنند.'); return; }
    setBusy(true); setError(null);
    try {
      const app = await api<Obj>('/applications', { json: { program_id: programId, ...(term ? { academic_term: term } : {}) } });
      router.push(`/applications/${app.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        const mine = await api<Obj[]>('/applications').catch(() => []);
        const existing = mine.find((a) => a.program_id === programId && a.status !== 'rejected');
        if (existing) return router.push(`/applications/${existing.id}`);
      }
      setError((e as Error).message);
    } finally { setBusy(false); }
  }
  return (
    <div>
      <Button onClick={apply} disabled={busy || loading || disabled} small={small} className="w-full">{busy || loading ? '…' : disabled ? 'ثبت‌نام بسته است' : label}</Button>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
