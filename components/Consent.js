'use client';
import { useEffect, useState } from 'react';
export default function Consent() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(!localStorage.getItem('consent')), []);
  const set = v => { localStorage.setItem('consent', v); setShow(false); dispatchEvent(new Event('consent')); };
  if (!show) return null;
  return (
    <div className="consent shadow" role="dialog" aria-label="Cookie consent">
      <p className="mb-2 small">We use cookies to show and measure ads that keep this site free. See our <a href="/privacy">privacy policy</a>.</p>
      <button className="btn btn-primary btn-sm me-2" onClick={() => set('yes')}>Accept</button>
      <button className="btn btn-outline-secondary btn-sm" onClick={() => set('no')}>Decline</button>
    </div>
  );
}
