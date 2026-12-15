// Persian labels for everything the backend sends as a code or an English value.
// Numbers, prices, websites, addresses and currency codes are NEVER translated.

export const STATUS_FA: Record<string, string> = {
  draft: 'پیش‌نویس', submitted: 'ارسال‌شده', in_review: 'در حال بررسی', documents_required: 'نیازمند مدارک',
  approved: 'تأیید شده', rejected: 'رد شده', completed: 'تکمیل شده',
};
export const DOC_STATUS_FA: Record<string, string> = { uploaded: 'بارگذاری‌شده', accepted: 'تأیید شده', rejected: 'رد شده' };
export const AVAIL_FA: Record<string, string> = { Available: 'ثبت‌نام باز', باز: 'ثبت‌نام باز', Closed: 'بسته', 'Quota Full': 'ظرفیت تکمیل' };
export const DOC_TYPE_FA: Record<string, string> = {
  passport: 'پاسپورت', diploma: 'دیپلم', transcript: 'ریز نمرات', language_certificate: 'مدرک زبان', photo: 'عکس', other: 'سایر',
};
export const IMPORT_STATUS_FA: Record<string, string> = { pending: 'در انتظار تأیید', applied: 'اعمال شده', rejected: 'رد شده' };

/** One lookup for every badge. */
export const LABEL_FA: Record<string, string> = { ...STATUS_FA, ...DOC_STATUS_FA, ...AVAIL_FA, ...IMPORT_STATUS_FA };

export const FIELD_FA: Record<string, string> = {
  phone: 'شماره تماس', first_name: 'نام', last_name: 'نام خانوادگی', birth_date: 'تاریخ تولد', nationality: 'ملیت',
  gender: 'جنسیت', passport_number: 'شماره پاسپورت', country_of_residence: 'کشور محل سکونت', address: 'نشانی',
  last_degree: 'آخرین مدرک تحصیلی', gpa: 'معدل', previous_major: 'رشته تحصیلی قبلی',
  previous_institution: 'مدرسه / دانشگاه قبلی', graduation_year: 'سال فارغ‌التحصیلی',
};
export const GENDER_OPTIONS = [{ value: '', label: 'انتخاب کنید' }, { value: 'male', label: 'مرد' }, { value: 'female', label: 'زن' }, { value: 'other', label: 'سایر' }];
export const DEGREE_OPTIONS = [
  { value: '', label: 'انتخاب کنید' }, { value: 'Diploma', label: 'دیپلم' }, { value: 'Associate', label: 'کاردانی' },
  { value: 'Bachelor', label: 'کارشناسی' }, { value: 'Master', label: 'کارشناسی ارشد' }, { value: 'PhD', label: 'دکتری' },
];
const OPTION_LABELS: Record<string, string> = Object.fromEntries([...GENDER_OPTIONS, ...DEGREE_OPTIONS].filter((o) => o.value).map((o) => [o.value, o.label]));
/** A stored detail value as the student should read it. */
export const detailValue = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : OPTION_LABELS[String(v)] ?? String(v));

export const QUAL_FA: Record<string, string> = {
  Associate: 'کاردانی', Bachelor: 'کارشناسی', 'Master with Thesis': 'کارشناسی ارشد (با پایان‌نامه)',
  'Master non Thesis': 'کارشناسی ارشد (بدون پایان‌نامه)', PHD: 'دکتری', 'Integrated PHD': 'دکتری یکپارچه',
};
const LANG_WORDS: Record<string, string> = {
  English: 'انگلیسی', Turkish: 'ترکی', Arabic: 'عربی', German: 'آلمانی', French: 'فرانسوی', Russian: 'روسی', Chinese: 'چینی',
};
export const langFa = (v: string | null | undefined) =>
  (v ?? '').replace(/English|Turkish|Arabic|German|French|Russian|Chinese/g, (w) => LANG_WORDS[w] ?? w).replace(/\s*[,+-]\s*/g, ' / ');
export const COUNTRY_FA: Record<string, string> = { Turkey: 'ترکیه' };
export const CITY_FA: Record<string, string> = { 'İstanbul': 'استانبول' };
export const placeFa = (city?: string | null, country?: string | null) =>
  [CITY_FA[city ?? ''] ?? city, COUNTRY_FA[country ?? ''] ?? country].filter(Boolean).join('، ');

/** "2027 Spring" -> "بهار 2027", "2026 Full Semester" -> "ترم کامل 2026" (the year stays as written). */
export function termFa(t: string | null | undefined) {
  if (!t) return '—';
  const year = t.match(/\d{4}/)?.[0] ?? '';
  const kind = /spring/i.test(t) ? 'بهار' : /full/i.test(t) ? 'ترم کامل' : /fall|autumn/i.test(t) ? 'پاییز' : /summer/i.test(t) ? 'تابستان' : '';
  return kind ? `${kind} ${year}`.trim() : t;
}
export const yearsFa = (v: string | null | undefined) => (v ? `${v} سال` : '—');
/** Faculty values come as "Economics.and.Administrative.Sciences". */
export const facultyText = (v: string | null | undefined) => (v ?? '').replace(/\./g, ' ').trim();

export const money = (n: unknown, currency?: string | null) => {
  const x = Number(n);
  return Number.isFinite(x) && x > 0 ? `${x.toLocaleString('en-US')} ${currency ?? ''}`.trim() : null;
};

// Persian (Solar Hijri) calendar with Latin digits, so dates match the prices and ids on the page.
const dateFmt = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { dateStyle: 'medium' });
const dateTimeFmt = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
export const fmtDate = (d: string | Date | null | undefined) => (d ? dateFmt.format(new Date(d)) : '—');
export const fmtDateTime = (d: string | Date | null | undefined) => (d ? dateTimeFmt.format(new Date(d)) : '—');

/** Safe link for the free-text website column (no scripts, trimmed, https by default). */
export function websiteLink(raw: string | null | undefined): { href: string; label: string } | null {
  const v = (raw ?? '').trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    return { href: u.href, label: v.replace(/^https?:\/\//i, '').replace(/\/$/, '') };
  } catch { return null; }
}
