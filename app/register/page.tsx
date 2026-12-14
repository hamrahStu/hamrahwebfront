'use client';
import { useState, type FormEvent } from 'react';
import { A, Button, Card, ErrorBox, Field, OkBox } from '@/components/ui';
import { api } from '@/lib/api';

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
      setInfo(r.message);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-sm">
      <Card title="Create an account">
        <form onSubmit={submit}>
          <Field label="Full name" required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" required minLength={8} hint="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorBox error={error} /><OkBox msg={info} />
          <Button disabled={busy}>{busy ? 'Creating…' : 'Register'}</Button>
        </form>
        <p className="mt-3 text-sm">Already registered? <A href="/login">Log in</A> (you must confirm the e-mail first).</p>
      </Card>
    </div>
  );
}
