'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { A, Button, ErrorBox, Field, OkBox } from '@/components/ui';
import { AuthShell, BackToSite, DarkField, PasswordField } from '@/components/AuthShell';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { faMessage } from '@/lib/errors';

/** Where to go after login when the user clicked "apply" while logged out. */
export const NEXT_KEY = 'hw:next';
const EMAIL_KEY = 'hw:email';

export function LoginForm({ audience }: { audience: 'student' | 'admin' }) {
  const { login, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);

  // "Remember me" also remembers the e-mail address on this device (never the password).
  useEffect(() => {
    const saved = localStorage.getItem(EMAIL_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of a browser-only value
    if (saved) setEmail(saved);
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      const me = await login(email, password, remember);
      if (remember) localStorage.setItem(EMAIL_KEY, email); else localStorage.removeItem(EMAIL_KEY);
      if (audience === 'admin' && me.role !== 'admin') {
        await logout();
        throw new Error('این حساب ادمین نیست. از ورود دانشجویان استفاده کنید.');
      }
      if (audience === 'student' && me.role === 'admin') {
        await logout();
        throw new Error('این حساب ادمین است. از «ورود ادمین» وارد شوید.');
      }
      const next = sessionStorage.getItem(NEXT_KEY);
      sessionStorage.removeItem(NEXT_KEY);
      router.push(audience === 'admin' ? '/admin' : next && next.startsWith('/') ? next : '/dashboard');
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  async function forgot() {
    setError(null); setInfo(null);
    try { const r = await api<{ message: string }>('/auth/forgot-password', { json: { email }, auth: false }); setInfo(faMessage(r.message)); }
    catch (err) { setError((err as Error).message); }
  }
  const admin = audience === 'admin';
  return (
    <AuthShell
      tone={audience}
      title={admin ? 'ورود ادمین' : 'ورود دانشجویان'}
      sub={admin ? 'با حساب مدیریتی خود وارد شوید.' : 'برای ادامه درخواست‌ها وارد حساب خود شوید.'}
      points={admin
        ? ['بررسی درخواست‌ها و تغییر وضعیت پرونده‌ها', 'بررسی و تأیید مدارک دانشجویان', 'مدیریت و به‌روزرسانی فهرست برنامه‌ها']
        : ['جستجو در همه برنامه‌های دانشگاه‌های ترکیه', 'ثبت درخواست در چند مرحله ساده', 'پیگیری وضعیت پرونده و پیام‌های کارشناسان']}
      footer={admin
        ? <div className="flex flex-wrap items-center justify-between gap-2"><span>دانشجو هستید؟ <Link href="/login" className="font-semibold text-rose-300 hover:underline">ورود دانشجویان</Link></span><BackToSite dark /></div>
        : <>حساب ندارید؟ <A href="/register">ثبت‌نام</A> · ادمین هستید؟ <A href="/admin/login">ورود ادمین</A></>}
    >
      <form onSubmit={submit}>
        {admin
          ? <DarkField label="ایمیل" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          : <Field label="ایمیل" type="email" required ltr autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />}
        <PasswordField label="رمز عبور" required dark={admin} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <label className={`mb-4 flex cursor-pointer items-center gap-2 text-sm ${admin ? 'text-slate-300' : 'text-slate-600'}`}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#d62738]" />
          مرا به خاطر بسپار
        </label>
        <p className={`-mt-2 mb-4 text-xs leading-6 ${admin ? 'text-slate-400' : 'text-slate-400'}`}>فعال: بعد از بستن مرورگر هم وارد می‌مانید و ایمیل شما یادآوری می‌شود. غیرفعال: با بستن مرورگر یا تب خارج می‌شوید.</p>
        <ErrorBox error={error} /><OkBox msg={info} />
        <Button disabled={busy} className="w-full">{busy ? 'در حال ورود…' : 'ورود'}</Button>
        <button type="button" className={`mt-4 block w-full text-center text-sm font-semibold disabled:opacity-40 ${admin ? 'text-rose-300' : 'text-brand'}`} onClick={forgot} disabled={!email}>رمز عبور را فراموش کرده‌اید؟</button>
      </form>
    </AuthShell>
  );
}
