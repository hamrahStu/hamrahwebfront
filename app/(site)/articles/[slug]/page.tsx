import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { IconBook, IconClock, IconWhatsApp } from '@/components/icons';
import { coverUrl, dateFa, decodeSlug } from '@/lib/articles';
import { articleJsonLd, getArticleForSeo } from '@/lib/seo';
import { whatsappLink } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const a = await getArticleForSeo(slug);
  if (!a) return { title: 'مقاله پیدا نشد', robots: { index: false, follow: false } };
  const url = `/articles/${encodeURIComponent(slug)}`;
  const image = a.has_cover ? [coverUrl(a.id, a.cover_v, 1200)] : undefined;
  return {
    title: a.title,
    description: a.summary ?? undefined,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: a.title, description: a.summary ?? undefined, url, publishedTime: a.published_at, modifiedTime: a.updated_at, images: image },
  };
}

// The article body was cleaned by the backend when it was saved (only headings, text formatting,
// lists, quotes, tables and links are kept), so it can be shown as it is.
async function Article({ params }: Props) {
  const slug = decodeSlug((await params).slug);
  const a = await getArticleForSeo(slug);
  if (!a) notFound();
  return (
    <>
      <JsonLd data={articleJsonLd(a, slug)} />
      <nav aria-label="مسیر" className="mb-4 text-sm text-muted">
        <Link href="/articles" className="font-semibold text-brand hover:underline">← همه مقاله‌ها</Link>
      </nav>
      <article className="mx-auto max-w-3xl">
        <header className="mb-6">
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            {a.category && <Link href="/articles" className="rounded-full bg-brand-soft px-3 py-1 font-bold text-brand">{a.category.name}</Link>}
            <time dateTime={a.published_at}>{dateFa(a.published_at)}</time>
            <span className="inline-flex items-center gap-1"><IconClock className="h-3.5 w-3.5" />{Number(a.reading_minutes).toLocaleString('en-US')} دقیقه مطالعه</span>
          </div>
          <h1 className="text-2xl font-extrabold leading-[1.6] md:text-4xl md:leading-[1.5]">{a.title}</h1>
          {a.summary && <p className="mt-4 text-base leading-8 text-slate-600">{a.summary}</p>}
        </header>
        {a.has_cover && (
          // eslint-disable-next-line @next/next/no-img-element -- our own API, already sized
          <img src={coverUrl(a.id, a.cover_v, 1200)} alt={a.title} className="mb-8 aspect-[16/9] w-full rounded-[28px] border border-rose-200/60 object-cover shadow-[0_10px_40px_rgba(30,40,80,0.08)]" />
        )}
        <div className="rich text-base leading-9 text-slate-800" dangerouslySetInnerHTML={{ __html: a.content }} />

        <aside className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-navy p-6 text-white">
          <div>
            <div className="text-lg font-extrabold">برای انتخاب دانشگاه و رشته مشاوره می‌خواهید؟</div>
            <p className="mt-1 text-sm text-white/70">مشاوره و بررسی پذیرش با کارشناسان همراه دانشجو رایگان است.</p>
          </div>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white transition hover:bg-brand-dark">
            <IconWhatsApp className="h-5 w-5" /> مشاوره رایگان
          </a>
        </aside>
      </article>

      {a.related?.length > 0 && (
        <section className="mx-auto mt-14 max-w-5xl">
          <h2 className="mb-5 text-xl font-extrabold">مقاله‌های بیشتر</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {a.related.map((r: { id: string; slug: string; title: string; has_cover: boolean; cover_v: number | null }) => (
              <Link key={r.id} href={`/articles/${encodeURIComponent(r.slug)}`} className="group overflow-hidden rounded-3xl border border-rose-200/60 bg-white/85 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_rgba(214,39,56,0.12)]">
                <span className="block aspect-[16/9] overflow-hidden bg-navy">
                  {r.has_cover
                    // eslint-disable-next-line @next/next/no-img-element -- our own API, already sized
                    ? <img src={coverUrl(r.id, r.cover_v, 480)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    : <span className="grid h-full w-full place-items-center text-white/30"><IconBook className="h-10 w-10" /></span>}
                </span>
                <span className="block p-4 text-sm font-extrabold leading-7 group-hover:text-brand">{r.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function ArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<p className="py-10 text-center text-sm text-muted">در حال بارگذاری…</p>}>
      <Article params={params} />
    </Suspense>
  );
}
