'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export function Nav() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const link = 'px-2 py-1 hover:underline';
  return (
    <nav className="flex flex-wrap items-center gap-2 border-b border-zinc-200 bg-white px-4 py-2 text-sm">
      <Link href="/" className="mr-3 font-bold">Hamrah Web <span className="font-normal text-zinc-400">dev console</span></Link>
      <Link href="/programs" className={link}>Programs</Link>
      {user && <Link href="/dashboard" className={link}>My applications</Link>}
      {user?.role === 'admin' && <Link href="/admin" className={link}>Admin</Link>}
      <span className="flex-1" />
      {loading ? <span className="text-zinc-400">…</span> : user ? (
        <>
          <span className="text-zinc-600">{user.email} <span className="rounded bg-zinc-100 px-1.5 text-xs">{user.role}</span></span>
          <button className={link} onClick={async () => { await logout(); router.push('/'); }}>Log out</button>
        </>
      ) : (
        <>
          <Link href="/login" className={link}>Student log in</Link>
          <Link href="/register" className={link}>Register</Link>
          <Link href="/admin/login" className={link}>Admin log in</Link>
        </>
      )}
    </nav>
  );
}
