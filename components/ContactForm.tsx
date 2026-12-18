'use client';
import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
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

/**
 * The form is in place, but the mail service is not connected yet, so nothing is sent.
 * It says so honestly instead of pretending. When the mail service exists, post the form to the backend here.
 * Every field is required.
 */
export function ContactForm() {
  const [done, setDone] = useState(false);
  const mid = useId();
  return (
    <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="text-sm">
      <div className="grid gap-x-5 sm:grid-cols-2">
        <In label="نام و نام خانوادگی" name="name" maxLength={100} autoComplete="name" placeholder="مثلاً: نیما رضایی" />
        <In label="شماره تماس" name="phone" type="tel" dir="ltr" maxLength={30} autoComplete="tel" placeholder="شمارهٔ موبایل شما" icon={<IconPhone className="h-5 w-5" />} />
      </div>
      <In label="ایمیل" name="email" type="email" dir="ltr" maxLength={150} autoComplete="email" placeholder="ایمیل فعال شما" icon={<IconMail className="h-5 w-5" />} />
      <Row label="چه کمکی از ما برمی‌آید؟" id={mid}>
        <textarea id={mid} name="message" required maxLength={2000} rows={6} className={`${box} resize-y p-4 leading-7`}
          placeholder="مثلاً: رشتهٔ مورد علاقه، مقطع، بودجه یا هر سؤالی که دارید…" />
      </Row>
      {done && (
        <p role="status" className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">
          ارسال پیام از طریق این فرم هنوز فعال نشده است و پیام شما ذخیره نشد. لطفاً از طریق تماس تلفنی یا واتساپ با ما در ارتباط باشید.
        </p>
      )}
      <button type="submit"
        className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-brand to-brand-dark text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(214,39,56,0.3)] transition hover:brightness-110">
        ارسال پیام
        <svg viewBox="0 0 24 24" className="h-5 w-5 -scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></svg>
      </button>
    </form>
  );
}
