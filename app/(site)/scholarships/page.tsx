import Link from 'next/link';
import { btnGhost, Card, PageHeader } from '@/components/ui';

export const metadata = { title: 'بورسیه و تخفیف شهریه دانشگاه‌های ترکیه', description: 'بورسیه‌ها و تخفیف شهریه دانشگاه‌های ترکیه و شرایط دریافت آن‌ها.', alternates: { canonical: '/scholarships' } };

export default function ScholarshipsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="بورسیه‌ها" sub="اطلاعات بورسیه‌ها و تخفیف‌های تحصیلی" />
      <Card>
        <p className="leading-8 text-slate-700">فهرست بورسیه‌ها و شرایط آن‌ها به‌زودی در این صفحه منتشر می‌شود.</p>
        <p className="mt-3 text-sm leading-7 text-muted">در حال حاضر شهریهٔ تخفیف‌خوردهٔ هر ترم در صفحهٔ برنامه‌ها نمایش داده می‌شود؛ می‌توانید بر اساس بازهٔ قیمت جستجو کنید.</p>
        <div className="mt-5"><Link href="/programs" className={btnGhost}>مشاهدهٔ برنامه‌ها و شهریه‌ها</Link></div>
      </Card>
    </div>
  );
}
