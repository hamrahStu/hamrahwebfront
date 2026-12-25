import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'مقالات',
  description: 'مقاله‌ها و راهنماهای تحصیل در ترکیه: انتخاب دانشگاه و رشته، شرایط پذیرش، اقامت دانشجویی، هزینه‌ها و بورسیه.',
  alternates: { canonical: '/articles' },
};

export default function Layout({ children }: { children: ReactNode }) { return children; }
