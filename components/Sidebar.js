import Link from 'next/link';
import AdSlot from './AdSlot';
import { CATEGORIES } from '@/lib/site';
export default function Sidebar() {
  return (
    <div className="sticky-top" style={{ top: '1rem' }}>
      <h2 className="h5">Topics</h2>
      <ul className="list-unstyled mb-4">
        {CATEGORIES.map(c => <li key={c}><Link href={`/category/${c.toLowerCase()}`}>{c}</Link></li>)}
      </ul>
      <AdSlot name="sidebar" />
    </div>
  );
}
