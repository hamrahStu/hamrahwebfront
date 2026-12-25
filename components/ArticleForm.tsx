'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RichEditor } from '@/components/RichEditor';
import { Button, Card, ErrorBox, Field, OkBox, Select, TextArea } from '@/components/ui';
import { ApiError, api } from '@/lib/api';
import { coverUrl } from '@/lib/articles';
import { faMessage } from '@/lib/errors';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

/** Create (no `article`) or edit one article: text, category, status, cover picture and body. */
export function ArticleForm({ article, onCreated }: { article?: Obj; onCreated?: () => void }) {
  const router = useRouter();
  const cats = useApi<Obj>('/admin/article-categories');
  const [title, setTitle] = useState<string>(article?.title ?? '');
  const [summary, setSummary] = useState<string>(article?.summary ?? '');
  const [categoryId, setCategoryId] = useState<string>(article?.category_id ?? '');
  const [slug, setSlug] = useState<string>(article?.slug ?? '');
  const [status, setStatus] = useState<string>(article?.status ?? 'draft');
  const [content, setContent] = useState<string>(article?.content ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dropCover, setDropCover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const existingCover = article?.has_cover && !dropCover ? coverUrl(article.id, article.cover_v, 640) : null;
  const shown = preview ?? existingCover;

  function pick(f: File | undefined) {
    if (!f) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(f); setPreview(URL.createObjectURL(f)); setDropCover(false);
  }
  function clearCover() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null); setPreview(null); setDropCover(true);
  }

  async function save() {
    setBusy(true); setErr(''); setOk('');
    try {
      const body = { title, summary: summary || null, content, category_id: categoryId || null, status, ...(slug.trim() ? { slug } : {}) };
      const saved = article
        ? await api<Obj>(`/admin/articles/${article.id}`, { method: 'PATCH', json: body })
        : await api<Obj>('/admin/articles', { method: 'POST', json: body });
      if (file) await api(`/admin/articles/${saved.id}/cover`, { method: 'PUT', form: (() => { const f = new FormData(); f.append('file', file); return f; })() });
      else if (dropCover && article?.has_cover) await api(`/admin/articles/${saved.id}/cover`, { method: 'DELETE' });
      // the screen of a new article stays alive behind the next page: let it start empty again
      if (!article) { router.replace(`/admin/articles/${saved.id}`); onCreated?.(); return; }
      setSlug(saved.slug); setFile(null); setOk(status === 'published' ? 'ذخیره شد و مقاله در سایت منتشر است.' : 'ذخیره شد (پیش‌نویس).');
    } catch (e) { setErr(e instanceof ApiError ? e.message : faMessage(String(e))); } finally { setBusy(false); }
  }

  async function remove() {
    if (!article || !confirm('این مقاله برای همیشه حذف شود؟')) return;
    setBusy(true); setErr('');
    try { await api(`/admin/articles/${article.id}`, { method: 'DELETE' }); router.replace('/admin/articles'); }
    catch (e) { setErr(e instanceof ApiError ? e.message : faMessage(String(e))); setBusy(false); }
  }

  const categories = [{ value: '', label: 'بدون دسته‌بندی' }, ...(cats.data?.data ?? []).map((c: Obj) => ({ value: c.id as string, label: c.name as string }))];

  return (
    <>
      <ErrorBox error={err} /><OkBox msg={ok} />
      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div>
          <Card>
            <Field label="عنوان مقاله" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
            <TextArea label="خلاصه (در کارت مقاله و گوگل نمایش داده می‌شود)" value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={400} rows={3} />
            <div className="mb-1.5 text-xs font-bold text-slate-500">متن مقاله</div>
            <RichEditor initial={content} onChange={setContent} />
          </Card>
        </div>
        <div>
          <Card title="انتشار">
            <Select label="وضعیت" value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: 'draft', label: 'پیش‌نویس (فقط ادمین می‌بیند)' }, { value: 'published', label: 'منتشر شده' }]} />
            <Select label="دسته‌بندی" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} options={categories} />
            <Field label="آدرس مقاله (اختیاری)" hint="خالی بگذارید تا از عنوان ساخته شود." value={slug} onChange={(e) => setSlug(e.target.value)} maxLength={120} />
            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={busy || title.trim().length < 3} onClick={() => void save()}>{busy ? 'در حال ذخیره…' : 'ذخیره'}</Button>
              <Link href="/admin/articles" className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold hover:bg-slate-50">بازگشت</Link>
            </div>
            {article && article.status === 'published' && (
              <p className="mt-4 text-xs"><Link className="font-bold text-brand hover:underline" href={`/articles/${encodeURIComponent(article.slug)}`} target="_blank">مشاهده در سایت ←</Link></p>
            )}
            {article && <button type="button" disabled={busy} onClick={() => void remove()} className="mt-4 block text-xs font-bold text-red-600 hover:underline">حذف مقاله</button>}
          </Card>
          <Card title="تصویر کاور">
            {shown
              // eslint-disable-next-line @next/next/no-img-element -- local preview or our own API
              ? <img src={shown} alt="" className="mb-3 aspect-[16/9] w-full rounded-2xl border border-slate-200 object-cover" />
              : <div className="mb-3 grid aspect-[16/9] w-full place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-xs text-muted">بدون کاور</div>}
            <label className="inline-flex h-9 cursor-pointer items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-bold hover:bg-slate-50">
              {shown ? 'تعویض تصویر' : 'انتخاب تصویر'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
            {shown && <button type="button" onClick={clearCover} className="ms-3 text-xs font-bold text-red-600 hover:underline">حذف</button>}
            <p className="mt-3 text-xs text-muted">PNG، JPG یا WEBP، حداکثر ۳ مگابایت. بهتر است افقی (نسبت ۱۶ به ۹) و حدود ۱۲۰۰ پیکسل عرض باشد. تصویر با دکمه «ذخیره» ثبت می‌شود.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
