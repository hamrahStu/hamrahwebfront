'use client';
import { useState, type FormEvent } from 'react';
import { A, Button, ErrorBox, Field, OkBox } from '@/components/ui';
import { AuthShell, PasswordField } from '@/components/AuthShell';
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
    <AuthShell
      title="ساخت حساب کاربری"
      sub="ثبت‌نام رایگان است و کمتر از یک دقیقه طول می‌کشد."
      points={['برنامه مناسب را پیدا و درخواست خود را ثبت کنید', 'اطلاعات و مدارک هر مرحله ذخیره می‌شود؛ هر وقت خواستید ادامه دهید', 'وضعیت پرونده را لحظه‌به‌لحظه ببینید']}
      footer={<>قبلاً ثبت‌نام کرده‌اید؟ <A href="/login">ورود</A></>}
    >
      <form onSubmit={submit}>
        <Field label="نام و نام خانوادگی (با حروف انگلیسی)" required minLength={2} autoComplete="name" ltr hint="همان‌طور که در پاسپورت نوشته شده است؛ با حروف انگلیسی (لاتین)" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Field label="ایمیل" type="email" required ltr autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label="رمز عبور" required minLength={8} autoComplete="new-password" hint="حداقل ۸ کاراکتر" value={password} onChange={(e) => setPassword(e.target.value)} />
        <ErrorBox error={error} /><OkBox msg={info} />
        <Button disabled={busy} className="w-full">{busy ? 'در حال ساخت حساب…' : 'ثبت‌نام'}</Button>
        <p className="mt-3 text-xs leading-6 text-muted">بعد از ثبت‌نام، پیوند تأیید به ایمیل شما ارسال می‌شود؛ پس از تأیید می‌توانید وارد شوید.</p>
      </form>
    </AuthShell>
  );
}
