'use client';
import { useId, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import Link from 'next/link';

export const btn = 'rounded bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 disabled:opacity-40';
export const btnGhost = 'rounded border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-40';
export const input = 'w-full rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm';

export const Button = (p: ButtonHTMLAttributes<HTMLButtonElement> & { ghost?: boolean }) => {
  const { ghost, className, ...rest } = p;
  return <button {...rest} className={`${ghost ? btnGhost : btn} ${className ?? ''}`} />;
};

export function Card({ title, children, right }: { title?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="mb-5 rounded-lg border border-zinc-200 bg-white p-4">
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="mb-3 text-sm">
      <label htmlFor={id} className="mb-1 block text-zinc-600">{label}</label>
      <input {...p} id={id} className={input} />
      {hint && <span className="text-xs text-zinc-400">{hint}</span>}
    </div>
  );
}

export function Select({ label, options, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: (string | { value: string; label: string })[] }) {
  const id = useId();
  return (
    <div className="mb-3 text-sm">
      <label htmlFor={id} className="mb-1 block text-zinc-600">{label}</label>
      <select {...p} id={id} className={input}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          return <option key={v} value={v}>{typeof o === 'string' ? o || '(any)' : o.label}</option>;
        })}
      </select>
    </div>
  );
}

export const ErrorBox = ({ error }: { error?: string | null }) =>
  error ? <p className="mb-3 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</p> : null;
export const OkBox = ({ msg }: { msg?: string | null }) =>
  msg ? <p className="mb-3 rounded border border-green-200 bg-green-50 p-2 text-sm text-green-700">{msg}</p> : null;
export const Loading = () => <p className="text-sm text-zinc-500">Loading…</p>;

const colors: Record<string, string> = {
  draft: 'bg-zinc-200', submitted: 'bg-blue-100 text-blue-800', in_review: 'bg-amber-100 text-amber-800',
  documents_required: 'bg-orange-100 text-orange-800', approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800', completed: 'bg-emerald-200 text-emerald-900',
  Available: 'bg-green-100 text-green-800', Closed: 'bg-zinc-200', 'Quota Full': 'bg-orange-100 text-orange-800',
  uploaded: 'bg-blue-100 text-blue-800', accepted: 'bg-green-100 text-green-800',
};
export const Badge = ({ value }: { value: string }) => (
  <span className={`rounded px-1.5 py-0.5 text-xs ${colors[value] ?? 'bg-zinc-100'}`}>{value}</span>
);

export function Pager({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage(p: number): void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <div className="mt-3 flex items-center gap-3 text-sm">
      <Button ghost disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</Button>
      <span>Page {page} / {pages} · {total} results</span>
      <Button ghost disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
    </div>
  );
}

export const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="text-blue-700 underline">{children}</Link>
);

/** Remarks are HTML from the source data: show them as plain text, never as markup. */
export const htmlToText = (html: string | null | undefined) =>
  (html ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
