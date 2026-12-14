'use client';
import type { ReactNode } from 'react';
import { A, Loading } from './ui';
import { useAuth } from '@/lib/auth';

export function RequireAuth({ admin, children }: { admin?: boolean; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <p className="text-sm">Please log in first: <A href={admin ? '/admin/login' : '/login'}>{admin ? 'admin login' : 'student login'}</A>.</p>;
  if (admin && user.role !== 'admin') return <p className="text-sm text-red-700">This page is for admins only (you are a {user.role}).</p>;
  return <>{children}</>;
}
