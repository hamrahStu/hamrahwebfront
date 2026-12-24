'use client';
import { useId, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type ButtonHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import Link from 'next/link';
import { LABEL_FA } from '@/lib/fa';

const control =
  'w-full rounded-full border border-slate-200 bg-white/90 px-5 text-sm text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50 disabled:text-slate-400';
export const input = `${control} h-12`;
const chevron =
  "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2364708a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:18px] bg-[position:left_1rem_center] bg-no-repeat pe-5 ps-10";

export const btn =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,39,56,0.25)] transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none';
export const btnGhost =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40';

export const Button = (p: ButtonHTMLAttributes<HTMLButtonElement> & { ghost?: boolean; small?: boolean }) => {
  const { ghost, small, className, ...rest } = p;
  return <button {...rest} className={`${ghost ? btnGhost : btn} ${small ? '!h-9 !px-4 !text-xs' : ''} ${className ?? ''}`} />;
};

export function Card({ title, children, right, className }: { title?: string; children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <section className={`card mb-5 rounded-[28px] border border-rose-200/60 bg-white/80 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.06)] backdrop-blur md:p-6 ${className ?? ''}`}>
      {(title || right) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="card-title text-base font-extrabold">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export const PageHeader = ({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) => (
  <div className="page-head mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
    {right}
  </div>
);

const Label = ({ id, children }: { id: string; children: ReactNode }) => (
  <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-slate-500">{children}</label>
);

/** `ltr` for emails, passwords, phones, numbers: typed left-to-right but aligned with the form. */
export function Field({ label, hint, ltr, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; ltr?: boolean }) {
  const id = useId();
  return (
    <div className="mb-4 text-sm">
      <Label id={id}>{label}</Label>
      <input {...p} id={id} dir={ltr ? 'ltr' : undefined} className={`${input} ${ltr ? 'text-right' : ''}`} />
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </div>
  );
}

export function TextArea({ label, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return (
    <div className="mb-4 text-sm">
      <Label id={id}>{label}</Label>
      <textarea {...p} id={id} className={`${control} min-h-24 rounded-3xl py-3`} />
    </div>
  );
}

export function Select({ label, options, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: (string | { value: string; label: string })[] }) {
  const id = useId();
  return (
    <div className="mb-4 text-sm">
      <Label id={id}>{label}</Label>
      <select {...p} id={id} className={`${input} ${chevron}`}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          return <option key={v} value={v}>{typeof o === 'string' ? o || '(همه)' : o.label}</option>;
        })}
      </select>
    </div>
  );
}

export const ErrorBox = ({ error }: { error?: string | null }) =>
  error ? <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null;
export const OkBox = ({ msg }: { msg?: string | null }) =>
  msg ? <p role="status" className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{msg}</p> : null;
export const Loading = () => (
  <div className="flex items-center gap-3 py-10 text-sm text-muted" role="status">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand" /> در حال بارگذاری…
  </div>
);
export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center text-sm text-muted">{children}</p>
);

const tones: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-600', submitted: 'bg-blue-50 text-blue-700', in_review: 'bg-amber-50 text-amber-700',
  documents_required: 'bg-orange-50 text-orange-700', approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700', completed: 'bg-teal-50 text-teal-700',
  Available: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200', باز: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200', 'ظرفیت تکمیل': 'bg-orange-50 text-orange-700', Closed: 'bg-slate-100 text-slate-600',
  'Quota Full': 'bg-orange-50 text-orange-700', uploaded: 'bg-blue-50 text-blue-700', accepted: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700', applied: 'bg-emerald-50 text-emerald-700',
};
export const Badge = ({ value }: { value: string }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${tones[value] ?? 'bg-slate-100 text-slate-600'}`}>
    {(value === 'Available' || value === 'باز') && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
    {LABEL_FA[value] ?? value}
  </span>
);

export const Stat = ({ label, value, tone }: { label: string; value: ReactNode; tone?: 'brand' }) => (
  <div className={`stat rounded-3xl border border-rose-200/60 bg-white/80 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.05)] ${tone === 'brand' ? 'stat-brand' : ''}`}>
    <div className={`text-3xl font-extrabold ${tone === 'brand' ? 'text-brand' : ''}`}>{value}</div>
    <div className="mt-1 text-xs font-semibold text-muted">{label}</div>
  </div>
);

/** Page numbers with "…" gaps: 1 … 4 5 [6] 7 8 … 104, plus previous / next. */
function pageList(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = new Set([1, pages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => keep.add(n));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => keep.add(n));
  const nums = [...keep].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return nums.flatMap((n, i) => (i > 0 && n - nums[i - 1] > 1 ? ['…' as const, n] : [n]));
}

export function Pager({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage(p: number): void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (total === 0) return null;
  const from = (page - 1) * limit + 1, to = Math.min(total, page * limit);
  const nav = 'inline-flex h-11 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-ink shadow-sm transition hover:border-brand/40 hover:text-brand disabled:pointer-events-none disabled:opacity-40';
  return (
    <nav aria-label="صفحه‌بندی" className="mt-8 flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" className={nav} disabled={page <= 1} onClick={() => onPage(page - 1)}>→ قبلی</button>
        {pageList(page, pages).map((n, i) => n === '…'
          ? <span key={`gap${i}`} aria-hidden className="px-1 text-lg font-bold tracking-widest text-slate-400">…</span>
          : (
            <button key={n} type="button" onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}
              className={`grid h-11 min-w-11 place-items-center rounded-2xl border px-3 text-sm font-extrabold transition ${n === page
                ? 'border-transparent bg-gradient-to-br from-brand to-brand-dark text-white shadow-[0_8px_20px_rgba(214,39,56,0.35)]'
                : 'border-slate-200 bg-white text-ink shadow-sm hover:border-brand/40 hover:text-brand'}`}>{n.toLocaleString('en-US')}</button>
          ))}
        <button type="button" className={nav} disabled={page >= pages} onClick={() => onPage(page + 1)}>بعدی ←</button>
      </div>
      <p className="text-xs text-muted">{from.toLocaleString('en-US')} تا {to.toLocaleString('en-US')} از {total.toLocaleString('en-US')} نتیجه</p>
    </nav>
  );
}

export const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="font-semibold text-brand underline-offset-4 hover:underline">{children}</Link>
);

/** Tables share one look. Wrap in <TableWrap> so wide ones scroll on phones. */
export const TableWrap = ({ children }: { children: ReactNode }) => (
  <div className="tablewrap overflow-x-auto rounded-3xl border border-rose-200/60 bg-white/80">{children}</div>
);
export const th = 'p-3 text-start text-xs font-bold text-slate-500';

/** Remarks are HTML from the source data: show them as plain text, never as markup. */
export const htmlToText = (html: string | null | undefined) =>
  (html ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
