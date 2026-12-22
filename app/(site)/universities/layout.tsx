import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'دانشگاه‌های ترکیه',
  description: 'فهرست دانشگاه‌های خصوصی و معتبر ترکیه، به‌ویژه استانبول؛ اطلاعات پذیرش، شرایط زبان، مدارک و برنامه‌های هر دانشگاه.',
  alternates: { canonical: '/universities' },
};

export default function Layout({ children }: { children: ReactNode }) { return children; }
