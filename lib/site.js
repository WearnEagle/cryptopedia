export const SITE = {
  name: 'Goldfish Cryptopedia',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://yuezzhdrhukfuuxvrnza.supabase.co',
  tagline: 'Crypto, explained from the bottom up.',
  description: 'Goldfish Cryptopedia explains Bitcoin, Ethereum, DeFi and Web3 with clear guides, daily news and analysis.',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@example.com'
};
export const CATEGORIES = ['Basics', 'Bitcoin', 'Ethereum', 'DeFi', 'Security', 'News'];
export const fmt = d => new Date(d).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
