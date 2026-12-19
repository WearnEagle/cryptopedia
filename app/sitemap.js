import { supabase } from '@/lib/supabase';
import { SITE, CATEGORIES } from '@/lib/site';
import { PAGES } from '@/lib/pages';
export const revalidate = 3600;
export default async function sitemap() {
  const { data } = await supabase.from('posts').select('slug,updated_at').eq('status', 'published');
  return [{ url: SITE.url, lastModified: new Date() },
    ...CATEGORIES.map(c => ({ url: `${SITE.url}/category/${c.toLowerCase()}` })),
    ...Object.keys(PAGES).map(p => ({ url: `${SITE.url}/${p}` })),
    ...(data || []).map(p => ({ url: `${SITE.url}/post/${p.slug}`, lastModified: p.updated_at }))];
}
