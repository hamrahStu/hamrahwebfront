'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { A, Button, Card, ErrorBox, Field, OkBox } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { faMessage } from '@/lib/errors';

/** Where to go after login when the user clicked "apply" while logged out. */
export const NEXT_KEY = 'hw:next';

export function LoginForm({ audience }: { audience: 'student' | 'admin' }) {
  const { login, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      const me = await login(email, password);
      if (audience === 'admin' && me.role !== 'admin') {
        await logout();
        throw new Error('این حساب مدیر نیست. از ورود دانشجویان استفاده کنید.');
      }
      if (audience === 'student' && me.role === 'admin') {
        await logout();
        throw new Error('این حساب مدیر است. از «ورود مدیران» وارد شوید.');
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
  return (
    <div className="mx-auto max-w-md pt-6">
      <Card title={audience === 'admin' ? 'ورود مدیران' : 'ورود دانشجویان'}>
        <form onSubmit={submit}>
          <Field label="ایمیل" type="email" required ltr value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="رمز عبور" type="password" required ltr value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorBox error={error} /><OkBox msg={info} />
          <div className="flex items-center justify-between gap-3">
            <Button disabled={busy}>{busy ? 'در حال ورود…' : 'ورود'}</Button>
            <button type="button" className="text-sm font-semibold text-brand disabled:opacity-40" onClick={forgot} disabled={!email}>رمز عبور را فراموش کرده‌اید؟</button>
          </div>
        </form>
        <p className="mt-5 text-sm text-muted">
          {audience === 'student'
            ? <>حساب ندارید؟ <A href="/register">ثبت‌نام</A> · مدیر هستید؟ <A href="/admin/login">ورود مدیران</A></>
            : <>دانشجو هستید؟ <A href="/login">ورود دانشجویان</A></>}
        </p>
      </Card>
    </div>
  );
}
