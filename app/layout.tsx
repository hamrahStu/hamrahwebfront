import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { Suspense } from "react";
import { preconnect } from "react-dom";
import { DebugPanel } from "@/components/DebugPanel";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const vazir = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazir", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'همراه دانشجو | تحصیل در ترکیه، پذیرش و مشاورهٔ رایگان', template: '%s | همراه دانشجو' },
  description: 'جستجوی برنامه‌های دانشگاه‌های ترکیه با شهریهٔ واقعی و ترم باز، مشاورهٔ رایگان انتخاب رشته، اخذ پذیرش، اقامت و استقرار در ترکیه. همراه دانشجو (HD EDUCATION) – استانبول.',
  applicationName: 'همراه دانشجو',
  keywords: ['تحصیل در ترکیه', 'پذیرش دانشگاه ترکیه', 'دانشگاه‌های ترکیه', 'مشاوره تحصیلی ترکیه', 'بورسیه ترکیه', 'اقامت دانشجویی ترکیه', 'تحصیل در استانبول', 'همراه دانشجو', 'HD EDUCATION'],
  authors: [{ name: 'همراه دانشجو' }],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'fa_IR', siteName: 'همراه دانشجو', url: '/', title: 'همراه دانشجو | تحصیل در ترکیه', description: 'برنامه‌ها و دانشگاه‌های ترکیه با شهریهٔ واقعی، مشاورهٔ رایگان و پیگیری پذیرش تا روز استقرار.', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'همراه دانشجو' }] },
  twitter: { card: 'summary_large_image', title: 'همراه دانشجو | تحصیل در ترکیه', description: 'برنامه‌ها و دانشگاه‌های ترکیه با شهریهٔ واقعی، مشاورهٔ رایگان و پیگیری پذیرش.', images: ['/og.png'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: '#062c51', width: 'device-width', initialScale: 1 };

const API_ORIGIN = (() => { try { return new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4010/api').origin; } catch { return null; } })();

export default function RootLayout({ children }: LayoutProps<"/">) {
  if (API_ORIGIN) { preconnect(API_ORIGIN); preconnect(API_ORIGIN, { crossOrigin: 'anonymous' }); } // open the connection to the API early (pictures + data)
  return (
    <html lang="fa" dir="rtl" className={`${vazir.variable} h-full antialiased`}>
      <body className="min-h-full pb-10">
        <AuthProvider>
          {children}
          {process.env.NODE_ENV !== 'production' && <DebugPanel />}
          <Suspense fallback={null}><WhatsAppFloat /></Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
