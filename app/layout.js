import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import Link from 'next/link';
import { Newsreader, Instrument_Sans } from 'next/font/google';
import { SITE } from '@/lib/site';
import AdSlot from '@/components/AdSlot';
import Consent from '@/components/Consent';

const serif = Newsreader({ subsets: ['latin'], variable: '--font-serif', style: ['normal', 'italic'] });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Crypto News, Guides and Explainers`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { siteName: SITE.name, type: 'website' },
  icons: { icon: '/logo-icon.svg' }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <nav className="navbar border-bottom">
          <div className="container">
            <Link className="navbar-brand brand d-flex align-items-center gap-2" href="/">
              <img src="/logo-icon.svg" alt="" width="36" height="36" />{SITE.name}
            </Link>
            <div className="d-flex gap-3 small"><Link href="/category/basics">Basics</Link><Link href="/category/news">News</Link><Link href="/about">About</Link><a href="/admin">Write</a></div>
          </div>
        </nav>

     
        <div className="container text-center" dangerouslySetInnerHTML={{ __html: `
<!-- BEGIN AADS AD UNIT 2467127 -->
<div id="frame" style="width: 100%;margin: auto;position: relative; z-index: 99998;">
  <iframe data-aa='2467127' src='//acceptable.a-ads.com/2467127/?size=Adaptive'
    style='border:0; padding:0; width:70%; height:auto; overflow:hidden;display: block;margin: auto'></iframe>
</div>
<!-- END AADS AD UNIT 2467127 -->
` }} />

        <div className="container"><AdSlot name="header" /></div>

        <div className="container"><AdSlot name="header" /></div>
        <main className="container py-3">{children}</main>
        <div className="container"><AdSlot name="footer" /></div>
        <footer className="container py-4 small text-body-secondary border-top">
          <div className="d-flex flex-wrap gap-3 mb-2">
            {['about', 'contact', 'privacy', 'terms', 'disclaimer'].map(p => <Link key={p} href={`/${p}`}>{p[0].toUpperCase() + p.slice(1)}</Link>)}
          </div>
          © {new Date().getFullYear()} {SITE.name}. Free to read. Not financial advice; crypto assets are volatile.
        </footer>
        <Consent />
      </body>
    </html>
  );
}
