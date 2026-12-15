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
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(215,26,74,0.25)] transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none';
export const btnGhost =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40';

export const Button = (p: ButtonHTMLAttributes<HTMLButtonElement> & { ghost?: boolean; small?: boolean }) => {
  const { ghost, small, className, ...rest } = p;
  return <button {...rest} className={`${ghost ? btnGhost : btn} ${small ? '!h-9 !px-4 !text-xs' : ''} ${className ?? ''}`} />;
};

export function Card({ title, children, right, className }: { title?: string; children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <section className={`mb-5 rounded-[28px] border border-rose-200/60 bg-white/80 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.06)] backdrop-blur md:p-6 ${className ?? ''}`}>
      {(title || right) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export const PageHeader = ({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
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
  <div className="rounded-3xl border border-rose-200/60 bg-white/80 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.05)]">
    <div className={`text-3xl font-extrabold ${tone === 'brand' ? 'text-brand' : ''}`}>{value}</div>
    <div className="mt-1 text-xs font-semibold text-muted">{label}</div>
  </div>
);

export function Pager({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage(p: number): void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm">
      <Button ghost small disabled={page <= 1} onClick={() => onPage(page - 1)}>قبلی</Button>
      <span className="text-muted">صفحه {page} از {pages} · {total.toLocaleString('en-US')} نتیجه</span>
      <Button ghost small disabled={page >= pages} onClick={() => onPage(page + 1)}>بعدی</Button>
    </div>
  );
}

export const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="font-semibold text-brand underline-offset-4 hover:underline">{children}</Link>
);

/** Tables share one look. Wrap in <TableWrap> so wide ones scroll on phones. */
export const TableWrap = ({ children }: { children: ReactNode }) => (
  <div className="overflow-x-auto rounded-3xl border border-rose-200/60 bg-white/80">{children}</div>
);
export const th = 'p-3 text-start text-xs font-bold text-slate-500';

/** Remarks are HTML from the source data: show them as plain text, never as markup. */
export const htmlToText = (html: string | null | undefined) =>
  (html ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
