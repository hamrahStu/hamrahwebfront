'use client';
import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { SITE } from '@/lib/site';
import { IconMail, IconPhone } from './icons';

const box = 'w-full rounded-2xl border border-slate-200 bg-slate-50/70 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10';

function Row({ label, icon, children, id }: { label: string; icon?: ReactNode; children: ReactNode; id: string }) {
  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-2 flex items-center gap-1 text-xs font-bold text-navy">{label}<span className="text-brand" aria-hidden>*</span></label>
      <div className="relative">
        {icon && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-slate-400">{icon}</span>}
        {children}
      </div>
    </div>
  );
}

function In({ label, icon, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: ReactNode }) {
  const id = useId();
  return (
    <Row label={label} icon={icon} id={id}>
      <input {...p} id={id} required className={`${box} h-13 ${icon ? 'pl-4 pr-12' : 'px-4'}`} />
    </Row>
  );
}

type Draft = { to: string; subject: string; body: string };

/**
 * No server involved: on submit the visitor's own mail app opens (mailto:) with the address, subject and
 * the typed details already filled in, and they press Send there. For people with webmail only, the
 * confirmation panel also offers a Gmail compose link. Every field is required.
 */
export function ContactForm() {
  const [draft, setDraft] = useState<Draft | null>(null);
  const mid = useId();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? '').trim();
    const d: Draft = {
      to: SITE.contact.email,
      subject: `پیام از فرم تماس سایت: ${v('name')}`,
      body: `نام: ${v('name')}\nشماره تماس: ${v('phone')}\nایمیل: ${v('email')}\n\n${v('message')}`,
    };
    setDraft(d);
    window.location.href = `mailto:${d.to}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
  }

  if (draft) {
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(draft.to)}&su=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
    return (
      <div role="status" className="rounded-3xl border border-emerald-200 bg-emerald-50 px-6 py-8 text-center">
        <p className="text-lg font-extrabold text-emerald-800">برنامه ایمیل شما باز شد</p>
        <p className="mt-2 text-sm leading-7 text-emerald-700">
          اطلاعات شما در ایمیل پر شده است. فقط کافی است در برنامه ایمیل دکمه «ارسال» را بزنید؛ پیام شما بعد از ارسال به دست ما می‌رسد.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a href={gmail} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-2xl bg-emerald-700 px-5 text-sm font-bold text-white transition hover:bg-emerald-800">
            برنامه ایمیل باز نشد؟ باز کردن در Gmail
          </a>
          <button type="button" onClick={() => setDraft(null)} className="text-sm font-bold text-emerald-800 underline">بازگشت به فرم</button>
        </div>
        <p className="mt-4 text-xs leading-6 text-emerald-700">یا خودتان به این نشانی ایمیل بنویسید: <span dir="ltr" className="font-bold">{draft.to}</span></p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="text-sm">
      <div className="grid gap-x-5 sm:grid-cols-2">
        <In label="نام و نام خانوادگی" name="name" minLength={2} maxLength={100} autoComplete="name" placeholder="مثلاً: نیما رضایی" />
        <In label="شماره تماس" name="phone" type="tel" dir="ltr" minLength={5} maxLength={30} autoComplete="tel" placeholder="شماره موبایل شما" icon={<IconPhone className="h-5 w-5" />} />
      </div>
      <In label="ایمیل" name="email" type="email" dir="ltr" maxLength={150} autoComplete="email" placeholder="ایمیل فعال شما" icon={<IconMail className="h-5 w-5" />} />
      <Row label="چه کمکی از ما برمی‌آید؟" id={mid}>
        <textarea id={mid} name="message" required minLength={5} maxLength={1000} rows={6} className={`${box} resize-y p-4 leading-7`}
          placeholder="مثلاً: رشته مورد علاقه، مقطع، بودجه یا هر سؤالی که دارید…" />
      </Row>
      <button type="submit"
        className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-brand to-brand-dark text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(214,39,56,0.3)] transition hover:brightness-110">
        ارسال پیام
        <svg viewBox="0 0 24 24" className="h-5 w-5 -scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></svg>
      </button>
    </form>
  );
}
