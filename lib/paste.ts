// Smart paste for the article editor.
// Whatever is pasted (a web page, Word / Google Docs, ChatGPT, Markdown text, a YouTube link or embed
// code) is turned into the simple HTML the article body supports: headings, paragraphs, bold/italic,
// lists, quotes, tables, links and YouTube players. The backend cleans the HTML again when it is saved.
// A YouTube video is never stored: only its 11-character id is kept, as an embed link.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const visible = (html: string) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() !== '';
const safeHref = (h: string) => /^(https?:\/\/|mailto:|tel:)/i.test(h.trim());

/** The video id of a YouTube link or of embed code that contains one (watch, youtu.be, shorts, live, embed). */
export function youtubeId(input: string): string | null {
  const m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s"'<>]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i.exec(input);
  return m ? m[1] : null;
}

/** The player block that is stored in the article. Nothing but this link is saved. */
export const videoHtml = (id: string) =>
  `<div class="yt" contenteditable="false"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="ویدیو یوتیوب" allowfullscreen loading="lazy"></iframe></div>`;

/** True when the text is only one YouTube link or one embed code. */
function onlyVideo(text: string): string | null {
  const t = text.trim();
  if (!t || t.includes('\n') && !/^<iframe[\s\S]*<\/iframe>$/i.test(t)) return null;
  if (/^https?:\/\/\S+$/i.test(t) || /^<iframe[\s\S]*<\/iframe>$/i.test(t)) return youtubeId(t);
  return null;
}

// ---------------------------------------------------------------- pasted HTML

const SKIP = new Set(['script', 'style', 'meta', 'link', 'head', 'title', 'noscript', 'svg', 'img', 'picture', 'video', 'audio', 'canvas', 'button', 'input', 'select', 'textarea', 'form', 'object', 'embed']);
const CONTAINER = new Set(['div', 'section', 'article', 'main', 'header', 'footer', 'aside', 'figure', 'figcaption', 'body', 'html', 'details', 'summary', 'center', 'nav', 'address']);
const HEADING: Record<string, string> = { h1: 'h2', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h4', h6: 'h4' };
const BLOCK = new Set([...CONTAINER, ...Object.keys(HEADING), 'p', 'ul', 'ol', 'li', 'blockquote', 'table', 'hr', 'pre', 'iframe', 'dl', 'dt', 'dd']);

function styled(el: HTMLElement, inner: string): string {
  const w = el.style?.fontWeight ?? '';
  const bold = w === 'bold' || w === 'bolder' || Number(w) >= 600;
  const italic = el.style?.fontStyle === 'italic';
  let out = inner;
  if (italic && visible(out)) out = `<em>${out}</em>`;
  if (bold && visible(out)) out = `<strong>${out}</strong>`;
  return out;
}

function inline(n: Node): string {
  if (n.nodeType === 3) return esc((n.textContent ?? '').replace(/[ \t\r\n\f\u00a0]+/g, ' '));
  if (n.nodeType !== 1) return '';
  const el = n as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (SKIP.has(tag)) return '';
  const kids = () => Array.from(el.childNodes).map(inline).join('');
  if (tag === 'br') return '<br>';
  if (tag === 'ul' || tag === 'ol') return list(el);
  if (tag === 'table') return table(el);
  if (tag === 'iframe') { const id = youtubeId(el.getAttribute('src') ?? ''); return id ? videoHtml(id) : ''; }
  if (BLOCK.has(tag)) return kids() + ' ';
  if (tag === 'a') {
    const href = el.getAttribute('href') ?? '';
    const t = kids();
    return safeHref(href) && visible(t) ? `<a href="${esc(href.trim())}">${t}</a>` : t;
  }
  const map: Record<string, string> = { strong: 'strong', b: 'strong', em: 'em', i: 'em', u: 'u', s: 's', strike: 's', del: 's' };
  const t = kids();
  if (map[tag]) {
    // Google Docs wraps everything in <b style="font-weight:normal">: that is not bold.
    if (tag === 'b' && (el.style?.fontWeight === 'normal' || el.style?.fontWeight === '400')) return t;
    return visible(t) ? `<${map[tag]}>${t}</${map[tag]}>` : t;
  }
  return styled(el, t); // span, font, ...: bold/italic only when the style says so
}

function list(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === 'li')
    .map((li) => Array.from(li.childNodes).map(inline).join('').replace(/\s+/g, ' ').replace(/(<br>\s*)+$/g, '').trim())
    .filter(visible);
  return items.length ? `<${tag}>${items.map((i) => `<li>${i}</li>`).join('')}</${tag}>` : '';
}

function table(el: Element): string {
  const rows = Array.from(el.querySelectorAll('tr')).map((tr) => {
    const cells = Array.from(tr.children).filter((c) => /^t[dh]$/i.test(c.tagName)).map((c) => {
      const t = c.tagName.toLowerCase();
      const span = ['colspan', 'rowspan'].map((a) => { const v = parseInt(c.getAttribute(a) ?? '', 10); return v > 1 ? ` ${a}="${v}"` : ''; }).join('');
      return `<${t}${span}>${Array.from(c.childNodes).map(inline).join('').replace(/\s+/g, ' ').trim()}</${t}>`;
    });
    return cells.length ? `<tr>${cells.join('')}</tr>` : '';
  }).filter(Boolean);
  return rows.length ? `<table><tbody>${rows.join('')}</tbody></table>` : '';
}

function blocks(parent: Node): string {
  let out = '';
  let run = '';
  const flush = () => { const t = run.replace(/^(<br>|\s)+|(<br>|\s)+$/g, ''); if (visible(t)) out += `<p>${t}</p>`; run = ''; };
  for (const c of Array.from(parent.childNodes)) {
    if (c.nodeType !== 1) { run += inline(c); continue; }
    const el = c as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (SKIP.has(tag)) continue;
    if (HEADING[tag]) {
      flush();
      const t = inline(el).replace(/<\/?(strong|em)>/g, '').replace(/\s+/g, ' ').trim();
      if (visible(t)) out += `<${HEADING[tag]}>${t}</${HEADING[tag]}>`;
    } else if (tag === 'p' || tag === 'dt' || tag === 'dd') {
      flush();
      const t = Array.from(el.childNodes).map(inline).join('').trim();
      if (visible(t)) out += `<p>${t}</p>`;
    } else if (tag === 'ul' || tag === 'ol') { flush(); out += list(el); }
    else if (tag === 'blockquote') { flush(); const q = blocks(el); if (visible(q)) out += `<blockquote>${q}</blockquote>`; }
    else if (tag === 'table') { flush(); out += table(el); }
    else if (tag === 'hr') { flush(); out += '<hr>'; }
    else if (tag === 'pre') { flush(); const t = (el.textContent ?? '').trim(); if (t) out += `<p>${t.split('\n').map(esc).join('<br>')}</p>`; }
    else if (tag === 'iframe') { flush(); const id = youtubeId(el.getAttribute('src') ?? ''); if (id) out += videoHtml(id); }
    else if (CONTAINER.has(tag) || tag === 'li') { flush(); out += blocks(el); }
    else run += inline(el); // a, span, strong, em, br, ...
  }
  flush();
  return out;
}

/** Pasted HTML (web page, Word, Google Docs, ChatGPT...) reduced to the formats the article supports. */
export function cleanPastedHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return blocks(doc.body);
}

// ------------------------------------------------------------------- Markdown

function fmt(t: string): string {
  return t
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*|__(?=\S)(.+?)(?<=\S)__/g, (_m, a, b) => `<strong>${a ?? b}</strong>`)
    .replace(/(^|[^\w*])\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '<s>$1</s>');
}

function inlineMd(text: string): string {
  const keep: string[] = [];
  const hold = (html: string) => `\u0001${keep.push(html) - 1}\u0001`;
  let t = esc(text);
  t = t.replace(/`([^`]+)`/g, (_m, c) => c);
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[^\s)]+)\)/g, (_m, label, url) => hold(`<a href="${url}">${fmt(label)}</a>`));
  t = t.replace(/(https?:\/\/[^\s<\u0001]*[^\s<.,;:!?)\]\u060c\u061b\u0001])/g, (url) => hold(`<a href="${url}">${url}</a>`));
  t = fmt(t);
  return t.replace(/\u0001(\d+)\u0001/g, (_m, i) => keep[Number(i)]);
}

const HEADING_MD = /^\s{0,3}(?:\d+[.)]\s+|[-*+]\s+)?(#{1,6})\s+(.+?)\s*#*\s*$/;
const ITEM_MD = /^(\s*)([-*+\u2022]|\d+[.)])\s+(.*)$/;
const HR_MD = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const FENCE = /^\s*```/;
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const cells = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const startsBlock = (l: string) => HEADING_MD.test(l) || HR_MD.test(l) || ITEM_MD.test(l) || /^\s{0,3}>/.test(l) || FENCE.test(l);

/** Markdown (what ChatGPT and most editors produce) turned into article HTML. */
export function markdownToHtml(src: string): string {
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const n = lines.length;
  let out = '';
  let i = 0;
  while (i < n) {
    const line = lines[i];
    if (line.trim() === '') { i++; continue; }
    if (FENCE.test(line)) {
      const buf: string[] = [];
      i++;
      while (i < n && !FENCE.test(lines[i])) buf.push(lines[i++]);
      i++;
      out += `<p>${buf.map(esc).join('<br>')}</p>`;
      continue;
    }
    const h = HEADING_MD.exec(line);
    if (h) {
      const tag = h[1].length <= 2 ? 'h2' : h[1].length === 3 ? 'h3' : 'h4';
      out += `<${tag}>${inlineMd(h[2].replace(/^\*\*(.+)\*\*$/, '$1'))}</${tag}>`;
      i++;
      continue;
    }
    if (HR_MD.test(line)) { out += '<hr>'; i++; continue; }
    const vid = onlyVideo(line);
    if (vid) { out += videoHtml(vid); i++; continue; }
    if (line.includes('|') && i + 1 < n && TABLE_SEP.test(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const body: string[][] = [];
      while (i < n && lines[i].trim() !== '' && lines[i].includes('|')) body.push(cells(lines[i++]));
      out += `<table><tbody><tr>${head.map((c) => `<th>${inlineMd(c)}</th>`).join('')}</tr>${body.map((r) => `<tr>${r.map((c) => `<td>${inlineMd(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      continue;
    }
    if (/^\s{0,3}>/.test(line)) {
      const buf: string[] = [];
      while (i < n && /^\s{0,3}>/.test(lines[i])) buf.push(lines[i++].replace(/^\s{0,3}>\s?/, ''));
      out += `<blockquote>${markdownToHtml(buf.join('\n'))}</blockquote>`;
      continue;
    }
    const li = ITEM_MD.exec(line);
    if (li) {
      const ordered = /\d/.test(li[2]);
      const items: string[] = [];
      while (i < n) {
        const m = ITEM_MD.exec(lines[i]);
        if (m && /\d/.test(m[2]) === ordered && !HEADING_MD.test(lines[i])) { items.push(m[3]); i++; continue; }
        if (lines[i].trim() === '') { // a blank line inside a loose list
          let j = i;
          while (j < n && lines[j].trim() === '') j++;
          const next = j < n ? ITEM_MD.exec(lines[j]) : null;
          if (next && /\d/.test(next[2]) === ordered && items.length) { i = j; continue; }
          break;
        }
        if (/^\s{2,}\S/.test(lines[i]) && items.length) { items[items.length - 1] += ' ' + lines[i].trim(); i++; continue; }
        break;
      }
      const tag = ordered ? 'ol' : 'ul';
      out += `<${tag}>${items.map((t) => `<li>${inlineMd(t)}</li>`).join('')}</${tag}>`;
      continue;
    }
    const buf = [line];
    i++;
    while (i < n && lines[i].trim() !== '' && !startsBlock(lines[i]) && !onlyVideo(lines[i])) buf.push(lines[i++]);
    out += `<p>${buf.map((l) => inlineMd(l.trim())).join('<br>')}</p>`;
  }
  return out;
}

const looksLikeMarkdown = (t: string) =>
  /^\s{0,3}#{1,6}\s+\S/m.test(t) || /^\s*(?:[-*+]|\d+[.)])\s+\S/m.test(t) || /\*\*[^*\n]+\*\*/.test(t) || /^\s{0,3}>\s?\S/m.test(t) ||
  /\[[^\]]+\]\(https?:\/\//.test(t) || /^\s*\|.+\|\s*$/m.test(t);

// ----------------------------------------------------------------- entry point

/**
 * HTML to insert for a paste, or null to paste the text as it is.
 * A single plain paragraph comes back without its <p>, so it joins the sentence being typed.
 */
export function smartPaste(html: string, text: string): string | null {
  const video = onlyVideo(text);
  if (video) return videoHtml(video) + '<p><br></p>';

  let out = '';
  if (html.trim()) {
    const cleaned = cleanPastedHtml(html);
    const structured = /<(h[234]|ul|ol|table|blockquote|strong|em|a |iframe)/.test(cleaned);
    // Text copied from a Markdown editor carries HTML with no structure: read its Markdown instead.
    if (visible(cleaned) && (structured || !looksLikeMarkdown(text))) out = cleaned;
  }
  if (!out && text.trim()) out = markdownToHtml(text);
  if (!out) return null;

  const one = /^<p>((?:(?!<\/?(?:p|div|h\d|ul|ol|table|blockquote|hr)\b)[\s\S])*)<\/p>$/.exec(out);
  if (one) return one[1];
  return out.endsWith('</div>') ? out + '<p><br></p>' : out; // room to keep typing after a video
}
