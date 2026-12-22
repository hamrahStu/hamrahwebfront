import type { ReactNode } from 'react';
import { ContactForm } from '@/components/ContactForm';
import { IconMail, IconPhone, IconPin, IconWhatsApp } from '@/components/icons';
import { SITE, whatsappLink } from '@/lib/site';

export const metadata = { title: 'تماس با ما', description: 'تماس با دفتر همراه دانشجو در استانبول؛ تلفن، واتساپ و پیام برای مشاورهٔ رایگان تحصیل در ترکیه.', alternates: { canonical: '/contact' } };

const chipBase = 'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition';

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">{icon}</span>
        <span className="text-sm font-extrabold">{title}</span>
      </div>
      {children}
    </div>
  );
}

export default function ContactPage() {
  const c = SITE.contact;
  const social = [
    c.telegram && { label: 'تلگرام', href: `https://t.me/${c.telegram}` },
    c.instagram && { label: 'اینستاگرام', href: `https://instagram.com/${c.instagram}` },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-9 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-dark">
          <span className="h-2 w-2 rounded-full bg-brand" /> مشاورهٔ تحصیل در ترکیه
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-navy md:text-4xl">با ما در تماس باشید</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-8 text-muted md:text-base">
          سؤالی دارید یا مطمئن نیستید از کجا شروع کنید؟ بنویسید یا زنگ بزنید؛ کنار شما هستیم تا مسیر دانشگاه، رشته و پذیرش را با هم روشن کنیم.
        </p>
      </div>

      <div className="grid overflow-hidden rounded-[36px] border border-slate-200/80 bg-white shadow-[0_28px_80px_rgba(6,44,81,0.14)] lg:grid-cols-[1.2fr_1fr]">
        {/* form */}
        <section className="p-6 sm:p-10 lg:p-12">
          <h2 className="text-2xl font-extrabold text-navy">پیامتان را برایمان بنویسید</h2>
          <p className="mb-8 mt-2 text-sm leading-7 text-muted">اطلاعات تماس و درخواستتان را بگذارید؛ مشاور ما در نخستین فرصت پاسخ می‌دهد.</p>
          <ContactForm />
        </section>

        {/* ways to reach us */}
        <aside className="relative overflow-hidden bg-gradient-to-b from-navy to-navy-900 p-6 text-white sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-navy-700/80 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="relative space-y-4">
            <div className="mb-2">
              <h2 className="text-2xl font-extrabold">کانال‌های ارتباطی</h2>
              <span className="mt-3 block h-1 w-12 rounded-full bg-brand" />
            </div>

            <Block icon={<IconPhone className="h-5 w-5" />} title="خطوط مشاورهٔ دفتر ترکیه">
              <p className="mb-3 flex items-center gap-2 text-xs leading-6 text-white/70">
                <IconWhatsApp className="h-4 w-4 shrink-0 text-[#4be585]" /> هر سه شماره در واتساپ هم فعال‌اند؛ به هرکدام که راحت‌ترید پیام بدهید.
              </p>
              <ul className="space-y-2.5">
                {c.phones.map((p) => (
                  <li key={p.tel} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-black/15 px-4 py-2.5">
                    <span dir="ltr" className="text-[15px] font-extrabold tracking-wide">{p.display}</span>
                    <span className="flex gap-2">
                      <a href={`tel:${p.tel}`} className={`${chipBase} bg-white/10 text-white hover:bg-white/20`}><IconPhone className="h-4 w-4" /> تماس</a>
                      <a href={whatsappLink(undefined, p.tel.replace(/\D/g, ''))} target="_blank" rel="noopener noreferrer"
                        className={`${chipBase} bg-[#25D366] text-white hover:bg-[#1fb957]`}><IconWhatsApp className="h-4 w-4" /> واتساپ</a>
                    </span>
                  </li>
                ))}
              </ul>
            </Block>

            {c.email && (
              <Block icon={<IconMail className="h-5 w-5" />} title="ایمیل">
                <a dir="ltr" href={`mailto:${c.email}`} className="block break-all text-[15px] font-bold hover:underline">{c.email}</a>
              </Block>
            )}

            <Block icon={<IconPin className="h-5 w-5" />} title="نشانی دفتر">
              <p className="text-[15px] font-bold leading-7">{c.address}</p>
              <p className="mt-1 text-xs leading-6 text-white/60">برای مراجعهٔ حضوری، لطفاً پیش از آمدن زمان ملاقات را با ما هماهنگ کنید.</p>
            </Block>

            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer"
              className="flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(37,211,102,0.35)] transition hover:bg-[#1fb957]">
              <IconWhatsApp className="h-6 w-6" /> گفتگوی مستقیم در واتساپ
            </a>

            {social.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs font-bold text-white/70">شبکه‌های اجتماعی:</span>
                {social.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                    className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-bold transition hover:bg-white/10">{s.label}</a>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <div className="mt-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">
        <iframe
          title="موقعیت دفتر روی نقشه" src={c.mapEmbed} width="600" height="450" loading="lazy" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" className="block h-[300px] w-full border-0 md:h-[360px]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-6 py-3.5 text-sm">
          <span className="font-semibold text-slate-600">{c.address}</span>
          <a href={c.mapLink} target="_blank" rel="noopener noreferrer" className="font-bold text-brand hover:underline">مشاهده در Google Maps</a>
        </div>
      </div>
    </div>
  );
}
