'use client';
import { usePathname } from 'next/navigation';
import { IconWhatsApp } from './icons';
import { whatsappLink } from '@/lib/site';

/** Round WhatsApp button fixed to the bottom-left of every page except the admin panel. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return (
    <a
      href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="مشاوره رایگان در واتساپ"
      className="group fixed bottom-8 left-8 z-40 sm:bottom-10 sm:left-10 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_10px_28px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:bg-[#1fb957] sm:pe-5"
    >
      <IconWhatsApp className="h-7 w-7" />
      <span className="hidden text-sm font-bold sm:inline">مشاوره رایگان</span>
    </a>
  );
}
