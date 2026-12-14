'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { A, Button, Card, ErrorBox, Field, OkBox } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';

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
        throw new Error('This account is not an admin. Use the student login instead.');
      }
      if (audience === 'student' && me.role === 'admin') {
        await logout();
        throw new Error('This is an admin account. Use the admin login (/admin/login).');
      }
      router.push(audience === 'admin' ? '/admin' : '/dashboard');
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  async function forgot() {
    setError(null); setInfo(null);
    try { const r = await api<{ message: string }>('/auth/forgot-password', { json: { email }, auth: false }); setInfo(r.message); }
    catch (err) { setError((err as Error).message); }
  }
  return (
    <div className="mx-auto max-w-sm">
      <Card title={audience === 'admin' ? 'Admin log in' : 'Student log in'}>
        <form onSubmit={submit}>
          <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorBox error={error} /><OkBox msg={info} />
          <div className="flex items-center gap-3">
            <Button disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
            <button type="button" className="text-sm text-blue-700 underline" onClick={forgot} disabled={!email}>Forgot password?</button>
          </div>
        </form>
        {audience === 'student'
          ? <p className="mt-3 text-sm">No account? <A href="/register">Register</A> · Staff? <A href="/admin/login">Admin login</A></p>
          : <p className="mt-3 text-sm">Not staff? <A href="/login">Student login</A></p>}
      </Card>
    </div>
  );
}
