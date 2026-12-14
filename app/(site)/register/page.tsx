'use client';
import { useState, type FormEvent } from 'react';
import { A, Button, Card, ErrorBox, Field, OkBox } from '@/components/ui';
import { api } from '@/lib/api';
import { faMessage } from '@/lib/errors';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      const r = await api<{ message: string }>('/auth/register', { json: { fullName, email, password }, auth: false });
      setInfo(faMessage(r.message));
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-md pt-6">
      <Card title="ساخت حساب کاربری">
        <form onSubmit={submit}>
          <Field label="نام و نام خانوادگی" required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Field label="ایمیل" type="email" required ltr value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="رمز عبور" type="password" required minLength={8} ltr hint="حداقل ۸ کاراکتر" value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorBox error={error} /><OkBox msg={info} />
          <Button disabled={busy}>{busy ? 'در حال ساخت حساب…' : 'ثبت‌نام'}</Button>
        </form>
        <p className="mt-5 text-sm text-muted">قبلاً ثبت‌نام کرده‌اید؟ <A href="/login">ورود</A> (ابتدا باید ایمیل خود را تأیید کنید)</p>
      </Card>
    </div>
  );
}
