import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import PostList from '@/components/PostList';
import Sidebar from '@/components/Sidebar';
import { CATEGORIES } from '@/lib/site';
export const revalidate = 300;
const find = n => CATEGORIES.find(c => c.toLowerCase() === n.toLowerCase());
export function generateMetadata({ params }) {
  const c = find(params.name); return c ? { title: `${c} articles`, description: `Guides and news about ${c} on Goldfish Cryptopedia.` } : {};
}
export default async function Category({ params }) {
  const c = find(params.name); if (!c) notFound();
  const { data } = await supabase.from('posts').select('title,slug,excerpt,cover_url,category,created_at,profiles!author_id(username)')
    .eq('status', 'published').eq('category', c).order('created_at', { ascending: false }).limit(30);
  return (<><h1 className="mb-0">{c}</h1><div className="row g-4"><div className="col-lg-8"><PostList posts={data || []} /></div><div className="col-lg-4"><Sidebar /></div></div></>);
}
