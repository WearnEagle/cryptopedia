import { Fragment } from 'react';
import Link from 'next/link';
import AdSlot from './AdSlot';
import { fmt } from '@/lib/site';
export default function PostList({ posts }) {
  if (!posts.length) return <p className="lead">No articles here yet. Check back soon.</p>;
  return posts.map((p, i) => (
    <Fragment key={p.slug}>
      <article className="post-card py-4">
        <div className="row g-3 align-items-center">
          {p.cover_url && <div className="col-md-4"><Link href={`/post/${p.slug}`}><img className="w-100" src={p.cover_url} alt="" loading="lazy" /></Link></div>}
          <div className="col">
            <Link className="small text-decoration-none" href={`/category/${p.category.toLowerCase()}`}>{p.category}</Link>
            <h2 className="h3"><Link href={`/post/${p.slug}`} className="text-reset text-decoration-none">{p.title}</Link></h2>
            <p className="mb-1">{p.excerpt}</p>
            <small className="text-body-secondary">{p.profiles?.username}, {fmt(p.created_at)}</small>
          </div>
        </div>
      </article>
      {i === 2 && <AdSlot name="inArticle" />}
    </Fragment>
  ));
}
