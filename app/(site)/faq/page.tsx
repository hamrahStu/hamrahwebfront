import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/ui';

export const metadata = { title: 'سوالات متداول', description: 'پاسخ پرسش‌های رایج دربارهٔ ثبت درخواست، مدارک، وضعیت پرونده و ترم‌های باز دانشگاه‌های ترکیه.', alternates: { canonical: '/faq' } };

const FAQ = [
  ['چطور برای یک برنامه درخواست بدهم؟', 'ابتدا ثبت‌نام کنید، سپس در صفحهٔ برنامه‌ها روی «ثبت درخواست» بزنید و مراحل را کامل کنید. هر مرحله ذخیره می‌شود و می‌توانید بعداً ادامه دهید.'],
  ['چه مدارکی لازم است؟', 'معمولاً پاسپورت، مدرک تحصیلی، ریز نمرات و مدرک زبان. فهرست دقیق را کارشناس بر اساس برنامه می‌تواند اعلام کند و در صورت نیاز مدرک اضافه می‌خواهد.'],
  ['فایل‌های من امن هستند؟', 'بله. مدارک در فضای خصوصی ذخیره می‌شوند و فقط شما و کارشناسان بررسی‌کننده به آن‌ها دسترسی دارند.'],
  ['وضعیت درخواستم را از کجا ببینم؟', 'در پنل خود، بخش «درخواست‌های من» و «اعلان‌ها». با هر تغییر وضعیت، اعلان جدید می‌بینید.'],
  ['منظور از «ترم باز» چیست؟', 'ترمی که در حال حاضر ثبت‌نام آن امکان‌پذیر است. فقط برای ترم‌های باز می‌توانید درخواست ثبت کنید.'],
  ['شهریه‌های نمایش‌داده‌شده قطعی هستند؟', 'قیمت‌ها از اطلاعات دانشگاه‌ها گرفته شده‌اند و ممکن است تغییر کنند. مبلغ نهایی را هنگام بررسی پرونده با شما تأیید می‌کنیم.'],
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <PageHeader title="سوالات متداول" sub="پاسخ پرسش‌های رایج دانشجویان" />
      <div className="space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group rounded-3xl border border-rose-200/60 bg-white/80 px-5 py-4 shadow-sm open:shadow-md">
            <summary className="cursor-pointer list-none font-bold marker:hidden">{q}</summary>
            <p className="mt-3 text-sm leading-8 text-slate-600">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
