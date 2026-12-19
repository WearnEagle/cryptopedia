import { notFound } from 'next/navigation';
import { PAGES } from '@/lib/pages';
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map(page => ({ page }));
export const generateMetadata = ({ params }) => PAGES[params.page] ? { title: PAGES[params.page].title, description: PAGES[params.page].text[0] } : {};
export default function Page({ params }) {
  const p = PAGES[params.page]; if (!p) notFound();
  return (<article className="post-body"><h1>{p.title}</h1>{p.text.map((t, i) => <p key={i}>{t}</p>)}</article>);
}
