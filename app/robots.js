import { SITE } from '@/lib/site';
export default () => ({ rules: { userAgent: '*', allow: '/', disallow: '/admin' }, sitemap: `${SITE.url}/sitemap.xml` });
