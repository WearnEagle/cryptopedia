'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ADS, REQUIRE_CONSENT } from '@/lib/ads';

export default function AdSlot({ name }) {
  const cfg = ADS[name], path = usePathname();
  const [ok, setOk] = useState(!REQUIRE_CONSENT), [wide, setWide] = useState(true);
  useEffect(() => {
    const check = () => setOk(!REQUIRE_CONSENT || localStorage.getItem('consent') === 'yes');
    check(); setWide(window.innerWidth >= 768);
    addEventListener('consent', check);
    return () => removeEventListener('consent', check);
  }, []);
  if (!cfg) return null;
  const s = wide ? cfg.desktop : cfg.mobile;
  if (!s.html) return null;
  return (
    <aside className="ad-wrap" style={{ minHeight: s.h + 26 }} aria-label="Advertisement">
      <small className="ad-label">Advertisement</small>
      {ok && s.html && (
        <iframe key={path + name + wide} title="Advertisement" width={s.w} height={s.h} loading="lazy"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          srcDoc={`<style>html,body{margin:0;height:100%;overflow:hidden}</style><body>${s.html}</body>`}
          style={{ border: 0, maxWidth: '100%' }} />
      )}
    </aside>
  );
}
