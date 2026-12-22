import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'رشته‌ها و برنامه‌های تحصیلی در ترکیه',
  description: 'جستجوی هزاران برنامهٔ دانشگاه‌های ترکیه با فیلتر دانشگاه، مقطع، زبان، شهر و شهریه؛ ترم باز، تخفیف و ثبت درخواست آنلاین.',
  alternates: { canonical: '/programs' },
};

export default function Layout({ children }: { children: ReactNode }) { return children; }
