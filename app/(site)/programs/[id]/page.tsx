'use client';
import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { ApplyButton } from '@/components/ApplyButton';
import { UniversityMark, Row } from '@/components/ProgramCard';
import { A, Badge, Card, ErrorBox, htmlToText, Loading, TableWrap, th } from '@/components/ui';
import { IconGlobe, IconPin } from '@/components/icons';
import { QUAL_FA, langFa, money, placeFa, termFa, websiteLink, yearsFa } from '@/lib/fa';
import { finalPrice, hasDiscount, isOpen, sortedTerms } from '@/lib/programs';
import { tr, trFaculty } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function ProgramView({ id }: { id: string }) {
  const { data: p, error, loading } = useApi<Obj>(`/programs/${id}`, false);
  if (loading) return <Loading />;
  if (error || !p) return <ErrorBox error={error ?? 'برنامه پیدا نشد'} />;

  const terms = sortedTerms(p.pricing);
  const site = websiteLink(p.official_website);
  const cur = p.currency_code as string | null;
  const remarks = htmlToText(p.remarks);

  return (
    <>
      <p className="mb-4 text-sm"><A href="/programs">← بازگشت به برنامه‌ها</A></p>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div>
          <Card>
            <h1 className="text-3xl font-extrabold leading-snug text-brand" dir="auto">{tr('title', p.title)}</h1>
            <p className="mt-1 text-sm text-muted">({langFa(p.instruction_language)}) · شناسه برنامه {p.program_id}</p>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-muted"><IconPin className="h-4 w-4" />{placeFa(p.city, p.country)}{p.campus_name ? ` · ${tr('campus', p.campus_name)}` : ''}</p>
            {p.location && <p className="mt-1 text-xs text-slate-400" dir="ltr" style={{ textAlign: 'right' }}>{p.location}</p>}
            <div className="mt-5 grid gap-x-10 sm:grid-cols-2">
              <Row k="دانشکده" v={trFaculty(p.academic_unit)} />
              <Row k="مقطع" v={QUAL_FA[p.qualification] ?? p.qualification} />
              <Row k="مدت تحصیل" v={yearsFa(p.study_period)} />
              <Row k="زبان تحصیل" v={langFa(p.instruction_language)} />
              {money(p.deposit_amount, cur) && <Row k="ودیعه ویزا" v={<span dir="ltr">{money(p.deposit_amount, cur)}</span>} />}
              {money(p.foundation_fee, cur) && <Row k="هزینه دوره زبان" v={<span dir="ltr">{money(p.foundation_fee, cur)}</span>} />}
            </div>
            {p.deposit_info && <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-muted">ودیعه: {tr('info', p.deposit_info)}</p>}
            {p.foundation_info && <p className="mt-2 rounded-2xl bg-slate-50 p-3 text-xs text-muted">دوره زبان: {tr('info', p.foundation_info)}</p>}
          </Card>

          <Card title="ترم‌ها و شهریه">
            <TableWrap>
              <table className="w-full text-sm">
                <thead><tr><th className={th}>ترم</th><th className={th}>وضعیت</th><th className={th}>شهریه عادی</th><th className={th}>با تخفیف</th><th className={th}>پرداخت نقدی</th><th className={th} /></tr></thead>
                <tbody>
                  {terms.map((t) => (
                    <tr key={t.priceId} className="border-t border-slate-100">
                      <td className="p-3 font-bold">{termFa(t.academicTerm)}</td>
                      <td className="p-3"><Badge value={t.availability} /></td>
                      <td className="p-3" dir="ltr">{hasDiscount(t) ? <s className="text-slate-400">{money(t.standardTuition, cur)}</s> : money(t.standardTuition, cur)}</td>
                      <td className="p-3 font-bold" dir="ltr">{hasDiscount(t) ? money(finalPrice(t), cur) : '—'}</td>
                      <td className="p-3 font-bold text-red-800" dir="ltr">{money(t.cashPaymentAmount, cur) ?? '—'}</td>
                      <td className="w-40 p-3">{isOpen(t.availability) && <ApplyButton programId={p.program_id} term={t.academicTerm} small label="درخواست برای این ترم" />}</td>
                    </tr>
                  ))}
                  {terms.length === 0 && <tr><td className="p-4 text-muted" colSpan={6}>اطلاعات شهریه ثبت نشده است.</td></tr>}
                </tbody>
              </table>
            </TableWrap>
            <p className="mt-3 text-xs text-muted">مبالغ سالانه و به {cur} هستند.</p>
          </Card>

          {remarks && <Card title="توضیحات"><p className="whitespace-pre-line text-sm leading-7" dir="auto">{tr('remarks', remarks)}</p></Card>}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <div className="flex flex-col items-center gap-2 text-center">
              <UniversityMark name={p.institution} id={p.institution_id} logoV={p.logo_v} size="h-24 w-36" />
              <div className="text-sm font-extrabold" dir="ltr">{p.institution}</div>
              {site && <a href={site.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm font-bold text-brand hover:underline" dir="ltr"><IconGlobe className="h-4 w-4" />{site.label}</a>}
            </div>
          </Card>
          <Card title="درخواست پذیرش">
            {terms.some((t) => isOpen(t.availability))
              ? <p className="text-sm text-muted">برای ثبت درخواست، دکمه «درخواست برای این ترم» را در جدول شهریه بزنید. درخواست شما به‌صورت پیش‌نویس ساخته می‌شود و می‌توانید بعداً کامل کنید.</p>
              : <p className="text-sm text-muted">در حال حاضر هیچ ترمی برای ثبت‌نام باز نیست.</p>}
          </Card>
        </aside>
      </div>
    </>
  );
}

// useParams() needs a Suspense boundary under Cache Components.
function ProgramRoute() {
  const { id } = useParams<{ id: string }>();
  return <ProgramView id={id} />;
}
export default function ProgramPage() {
  return <Suspense fallback={<Loading />}><ProgramRoute /></Suspense>;
}
