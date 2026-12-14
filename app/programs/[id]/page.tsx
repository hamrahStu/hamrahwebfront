'use client';
import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import { ApplyButton } from '@/components/ApplyButton';
import { A, Badge, Card, ErrorBox, htmlToText, Loading, Select } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function ProgramView({ id }: { id: string }) {
  const { data: p, error, loading } = useApi<Obj>(`/programs/${id}`, false);
  const [term, setTerm] = useState('');
  if (loading) return <Loading />;
  if (error || !p) return <ErrorBox error={error ?? 'Not found'} />;

  const pricing: Obj[] = p.pricing ?? [];
  const openTerms = pricing.filter((x) => x.availability === 'Available').map((x) => x.academicTerm as string);
  const chosen = term || openTerms[0] || '';
  const rows: [string, unknown][] = [
    ['Qualification', p.qualification], ['Academic unit', p.academic_unit], ['Language', p.instruction_language],
    ['Study period (years)', p.study_period], ['University', p.institution], ['Website', p.official_website?.trim()],
    ['Campus', p.campus_name], ['Address', p.location], ['City / country', `${p.city}, ${p.country}`],
    ['Deposit', `${p.deposit_amount} ${p.currency_code}${p.deposit_info ? ` (${p.deposit_info})` : ''}`],
    ['Foundation fee', `${p.foundation_fee} ${p.currency_code}${p.foundation_info ? ` (${p.foundation_info})` : ''}`],
    ['Remarks', htmlToText(p.remarks)],
  ];
  return (
    <>
      <p className="mb-2 text-sm"><A href="/programs">← Programs</A></p>
      <h1 className="mb-1 text-xl font-bold">{p.title}</h1>
      <p className="mb-4 text-sm text-zinc-500">Program #{p.program_id}</p>
      <Card title="Details">
        <table className="w-full text-sm"><tbody>
          {rows.map(([k, v]) => <tr key={k} className="border-t border-zinc-100"><td className="w-48 p-2 text-zinc-500">{k}</td><td className="p-2">{String(v ?? '') || '—'}</td></tr>)}
        </tbody></table>
      </Card>
      <Card title="Terms and prices (USD)">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-zinc-500"><tr><th className="p-2">Term</th><th className="p-2">Status</th><th className="p-2">Standard</th><th className="p-2">Discounted</th><th className="p-2">Cash</th></tr></thead>
          <tbody>{pricing.map((x) => (
            <tr key={x.priceId} className="border-t border-zinc-100"><td className="p-2">{x.academicTerm}</td><td className="p-2"><Badge value={x.availability} /></td><td className="p-2">{x.standardTuition}</td><td className="p-2">{x.discountedTuition}</td><td className="p-2">{x.cashPaymentAmount}</td></tr>
          ))}</tbody>
        </table>
      </Card>
      <Card title="Apply">
        {openTerms.length === 0 ? <p className="text-sm text-zinc-500">No term is open for applications.</p> : (
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-64"><Select label="Term" value={chosen} onChange={(e) => setTerm(e.target.value)} options={openTerms} /></div>
            <div className="pb-3"><ApplyButton programId={p.program_id} term={chosen} /></div>
          </div>
        )}
      </Card>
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
