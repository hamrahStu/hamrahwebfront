import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'همراه دانشجو',
    short_name: 'همراه دانشجو',
    description: 'تحصیل در ترکیه: برنامه‌ها، پذیرش و مشاورهٔ رایگان',
    start_url: '/',
    display: 'standalone',
    lang: 'fa',
    dir: 'rtl',
    background_color: '#ffffff',
    theme_color: '#062c51',
    icons: [{ src: '/icon.png', sizes: 'any', type: 'image/png' }],
  };
}
