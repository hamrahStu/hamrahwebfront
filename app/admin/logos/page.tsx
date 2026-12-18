'use client';
import { useRef, useState } from 'react';
import { Button, Card, ErrorBox, Loading, PageHeader } from '@/components/ui';
import { UniversityMark } from '@/components/ProgramCard';
import { ApiError, api } from '@/lib/api';
import { faMessage } from '@/lib/errors';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function LogosPage() {
  const list = useApi<Obj>('/universities?limit=100');
  const [busy, setBusy] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const [bump, setBump] = useState<Record<number, number>>({});
  const files = useRef<Record<number, HTMLInputElement | null>>({});

  async function upload(key: number, file: File | undefined) {
    if (!file) return;
    setBusy(key); setErr('');
    try {
      const form = new FormData(); form.append('file', file);
      const r = await api<Obj>(`/admin/universities/${key}/logo`, { method: 'PUT', form });
      setBump((b) => ({ ...b, [key]: r.logo_v }));
    } catch (e) { setErr(e instanceof ApiError ? e.message : faMessage(String(e))); } finally { setBusy(null); }
  }
  async function remove(key: number) {
    if (!confirm('لوگوی این دانشگاه حذف شود؟')) return;
    setBusy(key); setErr('');
    try {
      await api(`/admin/universities/${key}/logo`, { method: 'DELETE' });
      setBump((b) => ({ ...b, [key]: -1 }));
    } catch (e) { setErr(e instanceof ApiError ? e.message : faMessage(String(e))); } finally { setBusy(null); }
  }

  return (
    <>
      <PageHeader title="لوگوی دانشگاه‌ها" />
      <p className="mb-4 text-sm text-muted">فایل PNG، JPG یا WEBP (حداکثر ۲ مگابایت). بهتر است پس‌زمینه شفاف و حدود ۵۰۰ پیکسل عرض باشد.</p>
      <ErrorBox error={err || list.error} />{list.loading && <Loading />}
      <div className="grid gap-4 md:grid-cols-2">
        {list.data?.data.map((u: Obj) => {
          // the list is cached for a minute by the browser, so the state after a change is kept locally
          const changed = bump[u.univ_key];
          const has = changed === undefined ? !!u.has_logo : changed > 0;
          return (
            <Card key={u.univ_key}>
              <div className="flex items-center gap-4">
                <UniversityMark name={u.institution_name} id={has ? u.univ_key : null} logoV={changed !== undefined && changed > 0 ? changed : u.logo_v} size="h-20 w-28 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-extrabold" dir="ltr">{u.institution_name}</div>
                  <div className="mt-1 text-xs text-muted">{u.name_fa}</div>
                  <div className="mt-2 text-xs text-muted">{has ? <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">دارای لوگو</span> : <span className="inline-block rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-600">بدون لوگو</span>}</div>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <input ref={(el) => { files.current[u.univ_key] = el; }} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                    onChange={(e) => { void upload(u.univ_key, e.target.files?.[0]); e.target.value = ''; }} />
                  <Button type="button" disabled={busy === u.univ_key} onClick={() => files.current[u.univ_key]?.click()}>{has ? 'تعویض' : 'آپلود'}</Button>
                  {has && <button type="button" disabled={busy === u.univ_key} onClick={() => void remove(u.univ_key)} className="text-xs font-bold text-red-600 hover:underline">حذف</button>}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
