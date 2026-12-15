import { Card, PageHeader } from '@/components/ui';
import { SITE } from '@/lib/site';

export const metadata = { title: `تماس با ما | ${SITE.name}` };

export default function ContactPage() {
  const c = SITE.contact;
  const rows: [string, string | null, string | null][] = [
    ['ایمیل', c.email || null, c.email ? `mailto:${c.email}` : null],
    ['تلفن', c.phone || null, c.phone ? `tel:${c.phone}` : null],
    ['واتساپ', c.whatsapp ? `+${c.whatsapp}` : null, c.whatsapp ? `https://wa.me/${c.whatsapp}` : null],
    ['تلگرام', c.telegram ? `@${c.telegram}` : null, c.telegram ? `https://t.me/${c.telegram}` : null],
    ['اینستاگرام', c.instagram ? `@${c.instagram}` : null, c.instagram ? `https://instagram.com/${c.instagram}` : null],
  ];
  const shown = rows.filter((r) => r[1]);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="تماس با ما" sub="برای پرسش دربارهٔ برنامه‌ها یا پیگیری درخواست با ما در ارتباط باشید." />
      <Card title="راه‌های ارتباطی">
        {shown.length === 0 ? (
          <p className="text-sm leading-7 text-muted">راه‌های ارتباطی به‌زودی در همین صفحه اضافه می‌شود. تا آن زمان می‌توانید پس از ثبت‌نام، پیام و پیگیری پرونده را از پنل خود دنبال کنید.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map(([label, text, href]) => (
              <li key={label} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="font-semibold text-slate-500">{label}</span>
                <a dir="ltr" href={href!} className="font-bold text-brand hover:underline" {...(href!.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{text}</a>
              </li>
            ))}
          </ul>
        )}
        {c.address && <p className="mt-4 text-sm text-slate-600">نشانی: {c.address}</p>}
        {c.hours && <p className="mt-1 text-sm text-slate-600">ساعت پاسخگویی: {c.hours}</p>}
      </Card>
    </div>
  );
}
