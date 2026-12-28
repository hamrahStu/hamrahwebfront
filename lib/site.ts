// One place for the site's public identity and contact details.
// Leave a contact value empty ('') and it is simply not shown. Edit here, nowhere else.
export const SITE = {
  name: 'همراه دانشجو',
  tagline: 'راهنمای تحصیل دانشجویان ایرانی در ترکیه',
  contact: {
    // Temporary: Gmail until the domain exists; then switch to info@yourdomain (forwarding to Gmail).
    email: 'hamrahstu@gmail.com',
    phone: '+90 541 860 1000',
    // The three office lines (calls inside Turkey). tel = international form for the call link.
    phones: [
      { display: '0541 860 1000', tel: '+905418601000' },
      { display: '0541 860 8000', tel: '+905418608000' },
      { display: '0541 860 2000', tel: '+905418602000' },
    ],
    whatsapp: '905418601000',   // international number, digits only: used for the free-consultation chat
    telegram: '',   // username without @
    instagram: 'hamrah_daneshju',  // username without @
    address: 'ترکیه، استانبول، بیلیکدوزو',
    coordinates: `41°00'39.8"N 28°39'19.2"E`,
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d376.3312377343527!2d28.65506302921349!3d41.01103540000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNDHCsDAwJzM5LjgiTiAyOMKwMzknMTkuMiJF!5e0!3m2!1sen!2sus!4v1797599231941!5m2!1sen!2sus',
    mapLink: 'https://www.google.com/maps?q=41.011035,28.655063',
    hours: '',
  },
};

export const AGENT_LOGIN_URL = 'https://hamrahstu.vercel.app/login';

export const NAV = [
  { href: '/', label: 'خانه' },
  { href: '/programs', label: 'رشته‌ها' },
  { href: '/universities', label: 'دانشگاه‌ها' },
  { href: '/scholarships', label: 'بورسیه‌ها' },
  { href: '/articles', label: 'مقالات' },
  { href: '/about', label: 'درباره ما' },
  { href: '/contact', label: 'تماس با ما' },
];

/** Opens a WhatsApp chat with the office, with the first message already typed. */
export const whatsappLink = (text = 'سلام، برای مشاوره رایگان پیام می‌دهم.', number = SITE.contact.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** Fields shown as quick links on the home page (each opens /programs?q=...). */
export const POPULAR = ['پزشکی', 'دندانپزشکی', 'فیزیوتراپی', 'پرستاری', 'داروسازی', 'روان‌شناسی', 'مهندسی نرم‌افزار', 'معماری', 'مدیریت بازرگانی', 'هوش مصنوعی'];
