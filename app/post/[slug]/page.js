import { Fragment } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import sanitizeHtml from 'sanitize-html';
import { supabase } from '@/lib/supabase';
import { SITE, fmt } from '@/lib/site';
import AdSlot from '@/components/AdSlot';
import Engagement from '@/components/Engagement';
import Sidebar from '@/components/Sidebar';
export const revalidate = 300;

const getPost = async slug => (await supabase.from('posts').select('*,profiles!author_id(username)').eq('slug', slug).eq('status', 'published').maybeSingle()).data;
export async function generateMetadata({ params }) {
  const p = await getPost(params.slug); if (!p) return {};
  return { title: p.title, description: p.excerpt, alternates: { canonical: `/post/${p.slug}` },
    openGraph: { title: p.title, description: p.excerpt, type: 'article', images: p.cover_url ? [p.cover_url] : [] } };
}
export default async function Post({ params }) {
  const p = await getPost(params.slug); if (!p) notFound();
  const { data: related } = await supabase.from('posts').select('title,slug').eq('status', 'published').eq('category', p.category).neq('id', p.id).order('created_at', { ascending: false }).limit(4);
  const html = sanitizeHtml(p.content, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h2']),
    allowedAttributes: { a: ['href', 'rel'], img: ['src', 'alt', 'loading'] },
    allowedSchemes: ['https', 'http'],
    transformTags: { img: sanitizeHtml.simpleTransform('img', { loading: 'lazy', alt: p.title }), a: sanitizeHtml.simpleTransform('a', { rel: 'noopener nofollow' }) }
  });
  const blocks = html.split(/(?<=<\/(?:p|div|ul|h2)>)/).filter(Boolean);
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, datePublished: p.created_at, dateModified: p.updated_at,
    author: { '@type': 'Person', name: p.profiles?.username }, image: p.cover_url || undefined, publisher: { '@type': 'Organization', name: SITE.name } };
  return (
    <div className="row g-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="col-lg-8">
        <header className="mb-4">
          <Link className="small" href={`/category/${p.category.toLowerCase()}`}>{p.category}</Link>
          <h1 className="display-6">{p.title}</h1>
          <p className="text-body-secondary">{p.profiles?.username}, {fmt(p.created_at)}</p>
        </header>
        <div className="post-body">
          {blocks.map((b, i) => (
            <Fragment key={i}>
              <div dangerouslySetInnerHTML={{ __html: b }} />
              {blocks.length > 4 && (i === 2 || i === 7) && i < blocks.length - 1 && <AdSlot name="inArticle" />}
            </Fragment>))}
        </div>
        <AdSlot name="inArticle" />
        <Engagement postId={p.id} />
        {related?.length > 0 && (<section className="mt-5"><h2 className="h4">Keep reading</h2><ul>{related.map(r => <li key={r.slug}><Link href={`/post/${r.slug}`}>{r.title}</Link></li>)}</ul></section>)}
      </article>
      <div className="col-lg-4"><Sidebar /></div>
    </div>
  );
}
