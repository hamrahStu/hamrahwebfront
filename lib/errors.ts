// Persian versions of the backend's messages. The backend keeps English texts (they are part of its API);
// anything not listed here is shown as it came, so nothing is ever hidden.
const RULES: [RegExp, string][] = [
  [/^Invalid email or password/i, 'ایمیل یا رمز عبور اشتباه است.'],
  [/confirm your email/i, 'ابتدا ایمیل خود را از طریق پیوند ارسال‌شده تأیید کنید.'],
  [/Too many (emails|requests)|ThrottlerException|Too Many Requests/i, 'تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.'],
  [/If this email can be registered/i, 'اگر این ایمیل قابل ثبت‌نام باشد، پیوند تأیید برایتان ارسال شده است. صندوق ایمیل خود را بررسی کنید.'],
  [/If an account exists for this email/i, 'اگر حسابی با این ایمیل وجود داشته باشد، پیوند بازنشانی رمز برایتان ارسال شده است.'],
  [/Could not create the account/i, 'ساخت حساب ممکن نشد؛ دوباره تلاش کنید.'],
  [/weak|Password should/i, 'رمز عبور به‌اندازهٔ کافی قوی نیست.'],
  [/Invalid email address/i, 'ایمیل واردشده معتبر نیست.'],
  [/Invalid refresh token|jwt|token/i, 'نشست شما منقضی شده است؛ دوباره وارد شوید.'],
  [/Insufficient permissions/i, 'شما اجازهٔ این کار را ندارید.'],
  [/You already have an application for this program/i, 'برای این برنامه قبلاً درخواست داده‌اید.'],
  [/not open for applications|no longer open/i, 'ثبت‌نام این ترم باز نیست.'],
  [/Application not found/i, 'درخواست پیدا نشد.'],
  [/Program not found/i, 'برنامه پیدا نشد.'],
  [/Document not found/i, 'مدرک پیدا نشد.'],
  [/Only a draft application can be edited/i, 'فقط پیش‌نویس قابل ویرایش است.'],
  [/already submitted/i, 'این درخواست قبلاً ارسال شده است.'],
  [/The application is incomplete/i, 'درخواست هنوز کامل نیست.'],
  [/Some requested documents are still missing/i, 'برخی از مدارک خواسته‌شده هنوز بارگذاری نشده‌اند.'],
  [/No documents were requested/i, 'مدرکی از شما خواسته نشده است.'],
  [/Only PDF, JPG, PNG or WEBP/i, 'فقط فایل‌های PDF، JPG، PNG یا WEBP پذیرفته می‌شوند.'],
  [/Attach the file/i, 'ابتدا فایل را انتخاب کنید.'],
  [/File too large|too large|Payload Too Large/i, 'حجم فایل بیش از حد مجاز (۱۰ مگابایت) است.'],
  [/Too many documents/i, 'تعداد مدارک این درخواست به حد مجاز رسیده است.'],
  [/accepted document cannot be deleted/i, 'مدرک تأییدشده قابل حذف نیست.'],
  [/Documents can no longer be changed/i, 'مدارک این درخواست دیگر قابل تغییر نیست.'],
  [/file is missing from storage/i, 'فایل در سرور پیدا نشد؛ لطفاً دوباره بارگذاری شود.'],
  [/comment is required when rejecting/i, 'برای رد کردن مدرک، دلیل را بنویسید.'],
  [/cannot be moved to/i, 'این تغییر وضعیت مجاز نیست.'],
  [/status changed/i, 'وضعیت در همین حین تغییر کرده است؛ صفحه را دوباره بارگذاری کنید.'],
  [/Documents can only be requested/i, 'مدرک فقط در حین بررسی درخواست قابل درخواست است.'],
  [/Only \.json files/i, 'فقط فایل JSON پذیرفته می‌شود.'],
  [/not valid JSON/i, 'فایل JSON معتبر نیست.'],
  [/Invalid programs file/i, 'فایل برنامه‌ها معتبر نیست.'],
  [/already applied or rejected/i, 'این ایمپورت قبلاً اعمال یا رد شده است.'],
  [/No changes: the database already matches/i, 'تغییری وجود ندارد: پایگاه داده با این فایل یکی است.'],
  [/Nothing to update/i, 'چیزی برای تغییر نیست.'],
  [/minTuition cannot be greater/i, 'حداقل شهریه نمی‌تواند از حداکثر بیشتر باشد.'],
  [/Cannot reach the API|Failed to fetch|Network/i, 'ارتباط با سرور برقرار نشد. اتصال اینترنت یا روشن بودن بک‌اند را بررسی کنید.'],
  [/Request failed \(5\d\d\)|Internal server error/i, 'خطای سرور؛ کمی بعد دوباره تلاش کنید.'],
];

export function faMessage(text: string): string {
  for (const [re, fa] of RULES) if (re.test(text)) return fa;
  return text;
}
