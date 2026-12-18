// One place for the site's public identity and contact details.
// Leave a contact value empty ('') and it is simply not shown. Edit here, nowhere else.
export const SITE = {
  name: 'همراه دانشجو',
  tagline: 'راهنمای تحصیل دانشجویان ایرانی در ترکیه',
  contact: {
    email: '',
    phone: '',
    whatsapp: '',   // international number, digits only, e.g. 905xxxxxxxxx
    telegram: '',   // username without @
    instagram: '',  // username without @
    address: '',
    hours: '',
  },
};

export const AGENT_LOGIN_URL = 'https://hamrahstu.vercel.app/login';

export const NAV = [
  { href: '/', label: 'خانه' },
  { href: '/programs', label: 'رشته‌ها' },
  { href: '/universities', label: 'دانشگاه‌ها' },
  { href: '/scholarships', label: 'بورسیه‌ها' },
  { href: '/faq', label: 'سوالات متداول' },
  { href: '/about', label: 'درباره ما' },
  { href: '/contact', label: 'تماس با ما' },
];
