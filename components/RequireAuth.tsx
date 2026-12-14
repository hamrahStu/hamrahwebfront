'use client';
import type { ReactNode } from 'react';
import { A, Card, Loading } from './ui';
import { useAuth } from '@/lib/auth';

/** Shows its children only to a logged-in user (and, with `admin`, only to admins). The backend enforces this again on every call. */
export function RequireAuth({ admin, children }: { admin?: boolean; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) {
    return (
      <Card className="mx-auto mt-10 max-w-md text-center">
        <p className="mb-3 text-sm">برای دیدن این صفحه ابتدا وارد حساب خود شوید.</p>
        <A href={admin ? '/admin/login' : '/login'}>{admin ? 'ورود مدیران' : 'ورود دانشجویان'}</A>
      </Card>
    );
  }
  if (admin && user.role !== 'admin') {
    return <Card className="mx-auto mt-10 max-w-md text-center"><p className="text-sm text-red-700">این بخش فقط برای مدیران است.</p></Card>;
  }
  return <>{children}</>;
}
