'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

export interface ComboOption { value: string; label: string; /** extra words that also match when typing (e.g. the original English name) */ hint?: string; count?: number }

/** Lower-case, unify Arabic/Persian letter variants, drop ZWNJ/diacritics, so "کارشناسی" matches "کارشناسي". */
export const normalize = (s: string) =>
  s.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[‌ً-ٟ]/g, '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

const SHOWN = 80; // rows rendered at once; the rest appear as you type

/**
 * A searchable multi-select: type to narrow the list, click or press Enter to tick several values.
 * With `freeText` the typed words themselves can be added as a "contains" search term.
 */
export function MultiCombobox({ label, options, selected, onChange, placeholder = 'همه', freeText, freeTextLabel }: {
  label: string; options: ComboOption[]; selected: string[]; onChange(next: string[]): void;
  placeholder?: string; freeText?: boolean; freeTextLabel?: (text: string) => string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) { setOpen(false); setText(''); } };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
  const indexed = useMemo(() => options.map((o) => ({ o, hay: normalize(`${o.label} ${o.hint ?? ''}`) })), [options]);
  const q = normalize(text.trim());
  const matches = useMemo(() => {
    const words = q ? q.split(/\s+/) : [];
    const list = indexed.filter(({ hay }) => words.every((w) => hay.includes(w))).map((x) => x.o);
    // ticked ones first, so the choice stays visible when the box is opened again
    return list.sort((a, b) => Number(selected.includes(b.value)) - Number(selected.includes(a.value)));
  }, [indexed, q, selected]);

  const typed = text.trim();
  const canAddText = !!freeText && typed.length > 1 && !selected.includes(`text:${typed}`);
  type Row = { key: string; value: string; label: string; count?: number; isText?: boolean };
  const rows: Row[] = [
    ...(canAddText ? [{ key: 'text', value: `text:${typed}`, label: freeTextLabel ? freeTextLabel(typed) : `جستجوی «${typed}»`, isText: true }] : []),
    ...matches.slice(0, SHOWN).map((o) => ({ key: o.value, value: o.value, label: o.label, count: o.count })),
  ];
  const active = Math.min(cursor, rows.length - 1);

  const toggle = (value: string) => {
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
    if (value.startsWith('text:')) setText('');
    inputRef.current?.focus();
  };
  const labelOf = (v: string) => (v.startsWith('text:') ? `«${v.slice(5)}»` : byValue.get(v)?.label ?? v);
  const shown = selected.slice(0, 2);

  return (
    <div className="relative mb-4 text-sm" ref={root}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-slate-500">{label}</label>
      <div
        className={`relative flex min-h-12 w-full cursor-text flex-wrap items-center gap-1.5 rounded-3xl border bg-white/90 py-1.5 pe-10 ps-3 shadow-sm transition ${open ? 'border-brand ring-4 ring-brand/10' : 'border-slate-200'}`}
        onClick={() => { setOpen(true); inputRef.current?.focus(); }}
      >
        {shown.map((v) => (
          <span key={v} className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-dark">
            <span className="max-w-40 truncate">{labelOf(v).replace(/\s*\(\d[\d,]*\)\s*$/, '')}</span>
            <button type="button" aria-label="حذف" className="grid h-4 w-4 place-items-center rounded-full hover:bg-brand/15"
              onClick={(e) => { e.stopPropagation(); toggle(v); }}>×</button>
          </span>
        ))}
        {selected.length > 2 && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">+{selected.length - 2}</span>}
        <input
          id={id} ref={inputRef} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" autoComplete="off"
          aria-activedescendant={open && rows[active] ? `${id}-${active}` : undefined}
          className="min-w-16 flex-1 bg-transparent px-2 py-1.5 text-sm text-ink outline-none placeholder:text-slate-400"
          placeholder={selected.length ? '' : placeholder} value={text}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setText(e.target.value); setCursor(0); setOpen(true); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setCursor(Math.min(active + 1, rows.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor(Math.max(active - 1, 0)); }
            else if (e.key === 'Enter') { e.preventDefault(); if (open && rows[active]) toggle(rows[active].value); }
            else if (e.key === 'Escape') { setOpen(false); setText(''); }
            else if (e.key === 'Backspace' && !text && selected.length) onChange(selected.slice(0, -1));
          }}
        />
        <span aria-hidden className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-slate-400">
          <svg viewBox="0 0 24 24" className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </div>

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(11,37,69,0.16)]">
          <ul id={`${id}-list`} role="listbox" aria-multiselectable className="max-h-72 overflow-y-auto py-1">
            {rows.length === 0 && <li className="px-4 py-3 text-xs text-muted">موردی پیدا نشد.</li>}
            {rows.map((r, i) => {
              const on = selected.includes(r.value);
              return (
                <li key={r.key} id={`${id}-${i}`} role="option" aria-selected={on}
                  onMouseDown={(e) => e.preventDefault()} onClick={() => toggle(r.value)} onMouseEnter={() => setCursor(i)}
                  className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 ${i === active ? 'bg-slate-50' : ''} ${r.isText ? 'font-bold text-brand' : ''}`}>
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] text-white ${on ? 'border-brand bg-brand' : 'border-slate-300 bg-white'}`}>{on ? '✓' : ''}</span>
                  <span className="min-w-0 flex-1 truncate">{r.label}</span>
                  {r.count !== undefined && <span className="shrink-0 text-xs text-slate-400">{r.count.toLocaleString('en-US')}</span>}
                </li>
              );
            })}
            {!q && matches.length > SHOWN && <li className="px-4 py-2 text-xs text-muted">برای دیدن بقیه، تایپ کنید ({(matches.length - SHOWN).toLocaleString('en-US')} مورد دیگر)</li>}
          </ul>
          {selected.length > 0 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs">
              <span className="text-muted">{selected.length} مورد انتخاب شده</span>
              <button type="button" className="font-bold text-brand hover:underline" onMouseDown={(e) => e.preventDefault()} onClick={() => onChange([])}>پاک کردن</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
