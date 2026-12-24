'use client';
import { useState, useId, type ReactNode, type InputHTMLAttributes } from 'react';
import Link from 'next/link';
import { input } from './ui';
import { IconCheck } from './icons';
import { LogoMark } from './Logo';
import { SITE } from '@/lib/site';

/** Two-panel sign-in / sign-up layout. `tone="admin"` gives the staff entry a darker, separate look. */
export function AuthShell({ tone = 'student', title, sub, points, children, footer }: {
  tone?: 'student' | 'admin'; title: string; sub: string; points: string[]; children: ReactNode; footer: ReactNode;
}) {
  const admin = tone === 'admin';
  return (
    <div className={`mx-auto grid overflow-hidden rounded-[36px] border shadow-[0_30px_90px_rgba(30,40,80,0.14)] ${admin ? 'max-w-md border-white/15 bg-white/[0.07] backdrop-blur-xl shadow-[0_30px_90px_rgba(0,0,0,0.35)]' : 'max-w-4xl md:grid-cols-2 border-rose-200/60 bg-white/85'}`}>
      {!admin && <div className={`order-2 p-8 text-white md:order-1 md:p-10 ${admin ? 'bg-gradient-to-br from-navy-900 to-navy' : 'bg-gradient-to-br from-navy via-navy to-navy-700'}`}>
        <div className="mb-8 flex items-center gap-2">
          <LogoMark height={44} tile />
          <div><div className="font-extrabold">{SITE.name}</div><div className="text-xs text-white/70">{admin ? 'پنل مدیریت' : SITE.tagline}</div></div>
        </div>
        <h2 className="mb-4 text-2xl font-extrabold leading-9">{admin ? 'ورود ویژه کارشناسان و مدیران' : 'مسیر تحصیل در ترکیه از اینجا شروع می‌شود'}</h2>
        <ul className="space-y-3 text-sm leading-7 text-white/85">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-2"><span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/20"><IconCheck className="h-3 w-3" /></span>{p}</li>
          ))}
        </ul>
      </div>}
      <div className={`order-1 p-8 md:order-2 md:p-10 ${admin ? 'text-white' : ''}`}>
        {admin && (
          <div className="mb-7 flex items-center gap-3">
            <LogoMark height={40} tile />
            <div><div className="text-sm font-extrabold">{SITE.name}</div><span className="mt-0.5 inline-block rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold">پنل مدیریت</span></div>
          </div>
        )}
        <h1 className="mb-1 text-2xl font-extrabold">{title}</h1>
        <p className={`mb-6 text-sm ${admin ? 'text-slate-300' : 'text-muted'}`}>{sub}</p>
        {children}
        <div className={`mt-6 border-t pt-4 text-sm ${admin ? 'border-white/15 text-slate-300' : 'border-slate-100 text-muted'}`}>{footer}</div>
      </div>
    </div>
  );
}

/** A field with a show/hide button, for passwords. */
export function PasswordField({ label, hint, dark, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; dark?: boolean }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className="mb-4 text-sm">
      <label htmlFor={id} className={`mb-1.5 block text-xs font-bold ${dark ? 'text-slate-300' : 'text-slate-500'}`}>{label}</label>
      <div className="relative">
        <input {...p} id={id} type={show ? 'text' : 'password'} dir="ltr" className={`${input} text-right !pl-5 !pr-20 ${dark ? '!border-white/15 !bg-white/10 !text-white focus:!border-brand' : ''}`} />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-xs font-bold text-brand hover:bg-rose-50">{show ? 'پنهان' : 'نمایش'}</button>
      </div>
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </div>
  );
}

export function DarkField({ label, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <div className="mb-4 text-sm">
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-slate-300">{label}</label>
      <input {...p} id={id} dir="ltr" className={`${input} text-right !border-white/15 !bg-white/10 !text-white focus:!border-brand`} />
    </div>
  );
}

export const BackToSite = ({ dark = false }: { dark?: boolean }) => <Link href="/" className={`text-sm font-semibold hover:underline ${dark ? 'text-white/70 hover:text-white' : 'text-brand'}`}>← بازگشت به سایت</Link>;
