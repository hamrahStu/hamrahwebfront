'use client';
import DOMPurify from 'dompurify';
import { useMemo } from 'react';

// The university texts are HTML written in an editor (bold, colours, lists, tables, links).
// Whatever comes from the database is cleaned by DOMPurify before it is shown: scripts, event
// handlers, iframes, forms and javascript: links are removed. Only the browser runs this (the
// pages load their data after they open), so there is no server-side rendering of raw HTML.
// The texts carry the editor's bright accent colours (blue labels, orange values, red, yellow). On the site they are
// shown in the brand colours instead: blue -> navy, orange / yellow / red -> brand red. Greys, white, black and the
// already-dark navy stay as they are. Only the display changes; the stored text is never touched.
const NAVY = '#062c51';
const BRAND = '#d62738';
function toHsl(c: string): [number, number, number] | null {
  const v = c.trim().toLowerCase();
  let r: number, g: number, b: number;
  let m = v.match(/^hsla?\(\s*([\d.]+)(?:deg)?\s*[, ]\s*([\d.]+)%\s*[, ]\s*([\d.]+)%/);
  if (m) return [Number(m[1]) % 360, Number(m[2]) / 100, Number(m[3]) / 100];
  m = v.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)/);
  if (m) { r = Number(m[1]); g = Number(m[2]); b = Number(m[3]); }
  else if ((m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/))) {
    const h = m[1].length === 3 ? m[1].replace(/./g, (x) => x + x) : m[1];
    r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
  } else return null;
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (d === 0) return [0, 0, l];
  const sat = d / (1 - Math.abs(2 * l - 1));
  const hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(hue * 60 + 360) % 360, sat, l];
}
export function brandColor(c: string): string | null {
  const hsl = toHsl(c);
  if (!hsl) return null;
  const [h, s, l] = hsl;
  if (s < 0.4 || l < 0.22 || l > 0.85) return null; // grey, white, black, dark navy: keep
  if (h >= 190 && h < 290) return NAVY;
  if (h < 75 || h >= 340) return BRAND;
  return null; // greens and the like: keep
}
const recolor = (style: string) => style.replace(/(^|;)(\s*)color\s*:\s*([^;]+)/gi, (all, a: string, sp: string, v: string) => { const n = brandColor(v); return n ? `${a}${sp}color:${n}` : all; });

let hooked = false;
function setup() {
  if (hooked) return;
  hooked = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer'); }
    const style = node.getAttribute?.('style');
    if (style && /url\s*\(|expression|@import/i.test(style)) node.removeAttribute('style');
    else if (style) node.setAttribute('style', recolor(style));
    if (node.tagName === 'FONT' && node.getAttribute('color')) { const n = brandColor(node.getAttribute('color') ?? ''); if (n) node.setAttribute('color', n); }
  });
}

export function cleanHtml(html: string): string {
  setup();
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe', 'object', 'embed'], FORBID_ATTR: ['id', 'class'] });
}

export const isBlankHtml = (html: string | null | undefined) =>
  !html || html.replace(/<[^>]*>/g, '').replace(/&nbsp;|\s/g, '') === '';

export function SafeHtml({ html }: { html: string }) {
  const clean = useMemo(() => cleanHtml(html), [html]);
  return <div className="rich text-sm leading-8" dangerouslySetInnerHTML={{ __html: clean }} />;
}
