import { IconWhatsApp } from './icons';
import { whatsappLink } from '@/lib/site';

/** "Contact your consultant now": opens WhatsApp with a message that already names the application. */
export function ContactConsultant({ program, compact = false }: { program?: string | null; compact?: boolean }) {
  const href = whatsappLink(`سلام، درخواست من برای ${program ?? 'یکی از رشته‌ها'} ثبت شده و می‌خواهم با مشاور خود صحبت کنم.`);
  if (compact) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 text-sm font-bold text-white transition hover:bg-navy-700">
        <IconWhatsApp className="h-5 w-5 text-[#4be585]" /> همین حالا با مشاور خود تماس بگیرید
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-navy to-navy-700 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(6,44,81,0.25)] transition hover:brightness-110">
      <IconWhatsApp className="h-5 w-5 text-[#4be585]" /> همین حالا با مشاور خود تماس بگیرید
    </a>
  );
}
