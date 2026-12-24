import { JsonLd } from '@/components/JsonLd';

export const FAQ: [string, string][] = [
  ['چطور برای یک برنامه درخواست بدهم؟', 'ابتدا ثبت‌نام کنید، سپس در صفحه برنامه‌ها روی «ثبت درخواست» بزنید و مراحل را کامل کنید. هر مرحله ذخیره می‌شود و می‌توانید بعداً ادامه دهید.'],
  ['چه مدارکی لازم است؟', 'معمولاً پاسپورت، مدرک تحصیلی، ریز نمرات و مدرک زبان. فهرست دقیق را کارشناس بر اساس برنامه اعلام می‌کند و در صورت نیاز مدرک اضافه می‌خواهد.'],
  ['فایل‌های من امن هستند؟', 'بله. مدارک در فضای خصوصی ذخیره می‌شوند و فقط شما و کارشناسان بررسی‌کننده به آن‌ها دسترسی دارند.'],
  ['وضعیت درخواستم را از کجا ببینم؟', 'در پنل خود، بخش «درخواست‌های من» و «اعلان‌ها». با هر تغییر وضعیت، اعلان جدید می‌بینید.'],
  ['منظور از «ترم باز» چیست؟', 'ترمی که در حال حاضر ثبت‌نام آن امکان‌پذیر است. فقط برای ترم‌های باز می‌توانید درخواست ثبت کنید.'],
  ['شهریه‌های نمایش‌داده‌شده قطعی هستند؟', 'قیمت‌ها از اطلاعات دانشگاه‌ها گرفته شده‌اند و ممکن است تغییر کنند. مبلغ نهایی را هنگام بررسی پرونده با شما تأیید می‌کنیم.'],
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="text-xs font-extrabold tracking-wide text-brand">سوالات متداول</span>
        <h2 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-4xl">پاسخ پرسش‌های رایج</h2>
        <p className="mt-3 text-base leading-8 text-muted">اگر پاسخ سؤالتان این‌جا نیست، از مشاور ما بپرسید.</p>
      </div>
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group rounded-2xl border border-slate-200/70 bg-white px-5 py-4 shadow-[0_8px_30px_rgba(30,40,80,0.05)] open:border-brand/30">
            <summary className="cursor-pointer list-none font-bold text-navy marker:hidden">{q}</summary>
            <p className="mt-3 text-sm leading-8 text-slate-600">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
