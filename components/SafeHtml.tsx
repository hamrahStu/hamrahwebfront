'use client';
import DOMPurify from 'dompurify';
import { useMemo } from 'react';

// The university texts are HTML written in an editor (bold, colours, lists, tables, links).
// Whatever comes from the database is cleaned by DOMPurify before it is shown: scripts, event
// handlers, iframes, forms and javascript: links are removed. Only the browser runs this (the
// pages load their data after they open), so there is no server-side rendering of raw HTML.
let hooked = false;
function setup() {
  if (hooked) return;
  hooked = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer'); }
    const style = node.getAttribute?.('style');
    if (style && /url\s*\(|expression|@import/i.test(style)) node.removeAttribute('style');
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
