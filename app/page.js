import { supabase } from '@/lib/supabase';
import PostList from '@/components/PostList';
import Sidebar from '@/components/Sidebar';
import { SITE } from '@/lib/site';
export const revalidate = 300;
export default async function Home() {
  const { data } = await supabase.from('posts').select('title,slug,excerpt,cover_url,category,created_at,profiles!author_id(username)')
    .eq('status', 'published').order('created_at', { ascending: false }).limit(30);
  return (
    <>
      <h1 className="visually-hidden">{SITE.name}: {SITE.tagline}</h1>
      <div className="row g-4"><div className="col-lg-8"><PostList posts={data || []} /></div><div className="col-lg-4"><Sidebar /></div></div>
    </>
  );
}
