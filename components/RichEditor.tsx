'use client';
import { useEffect, useRef, type ClipboardEvent, type MouseEvent } from 'react';
import { smartPaste, videoHtml, youtubeId } from '@/lib/paste';

// A small writing box for article bodies: headings, bold, italic, lists, quote and links.
// It uses the browser's own editing (contentEditable). The backend cleans the HTML again when it is
// saved, so nothing unsafe can be stored even if this box is bypassed.
// Pasting is smart (lib/paste.ts): web pages, Word/Docs, ChatGPT and Markdown keep their headings, lists,
// bold, links and tables; a YouTube link or embed code becomes a player (only the video id is stored).
const BTN = 'grid h-9 min-w-9 place-items-center rounded-xl px-2.5 text-sm font-bold text-slate-600 transition hover:bg-brand-soft hover:text-brand';

// keep the text selection while a toolbar button is pressed
function Tool({ label, title, onClick, extra = '' }: { label: string; title: string; onClick(): void; extra?: string }) {
  return (
    <button type="button" title={title} aria-label={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick} className={`${BTN} ${extra}`}>{label}</button>
  );
}

export function RichEditor({ initial, onChange }: { initial: string; onChange(html: string): void }) {
  const box = useRef<HTMLDivElement>(null);

  // The text is put in once; after that the browser owns it (resetting it would move the cursor).
  useEffect(() => {
    if (!box.current) return;
    box.current.innerHTML = initial;
    box.current.querySelectorAll('.yt').forEach((v) => v.setAttribute('contenteditable', 'false'));
    document.execCommand('defaultParagraphSeparator', false, 'p');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial text only
  }, []);

  const emit = () => { if (box.current) onChange(box.current.innerHTML); };
  const run = (cmd: string, arg?: string) => { box.current?.focus(); document.execCommand(cmd, false, arg); emit(); };
  const block = (tag: string) => run('formatBlock', document.queryCommandValue('formatBlock').toLowerCase() === tag ? 'p' : tag);
  const link = () => {
    const url = window.prompt('آدرس لینک (مثلاً https://example.com)');
    if (!url?.trim()) return;
    const u = url.trim();
    run('createLink', /^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : `https://${u}`);
  };
  const video = () => {
    const input = window.prompt('لینک ویدیوی یوتیوب یا کد embed آن را بگذارید');
    if (!input?.trim()) return;
    const id = youtubeId(input);
    if (!id) { window.alert('این آدرس، لینک معتبر یوتیوب نیست.'); return; }
    run('insertHTML', videoHtml(id) + '<p><br></p>');
  };
  const paste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    const html = smartPaste(e.clipboardData.getData('text/html'), text);
    if (html === null) document.execCommand('insertText', false, text);
    else document.execCommand('insertHTML', false, html);
    emit();
  };
  // The red "remove video" label is drawn on the player (CSS); a click on the player's frame itself hits it.
  const click = (e: MouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.classList.contains('yt')) { t.remove(); emit(); }
  };
  return (
    <div className="mb-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50/70 p-2">
        <Tool label="عنوان" title="عنوان بخش" onClick={() => block('h2')} />
        <Tool label="زیرعنوان" title="زیرعنوان" onClick={() => block('h3')} />
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <Tool label="B" title="پررنگ" onClick={() => run('bold')} extra="font-extrabold" />
        <Tool label="I" title="کج" onClick={() => run('italic')} extra="italic" />
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <Tool label="• لیست" title="لیست نقطه‌ای" onClick={() => run('insertUnorderedList')} />
        <Tool label="۱. لیست" title="لیست شماره‌دار" onClick={() => run('insertOrderedList')} />
        <Tool label="نقل‌قول" title="نقل‌قول" onClick={() => block('blockquote')} />
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <Tool label="ویدیو یوتیوب" title="افزودن ویدیوی یوتیوب (فقط لینک پخش‌کننده ذخیره می‌شود)" onClick={video} />
        <Tool label="لینک" title="افزودن لینک به متن انتخاب‌شده" onClick={link} />
        <Tool label="حذف لینک" title="حذف لینک" onClick={() => run('unlink')} />
        <Tool label="پاک‌کردن قالب" title="پاک‌کردن قالب‌بندی" onClick={() => run('removeFormat')} />
      </div>
      <div
        ref={box}
        contentEditable
        suppressContentEditableWarning
        dir="rtl"
        role="textbox"
        aria-multiline="true"
        aria-label="متن مقاله"
        onInput={emit}
        onBlur={emit}
        onPaste={paste}
        onClick={click}
        className="rich rich-edit min-h-[22rem] px-5 py-4 text-[15px] leading-8 outline-none"
      />
    </div>
  );
}
