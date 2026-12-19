import { SITE } from './site';
export const PAGES = {
  about: { title: 'About', text: [
    `${SITE.name} is a free crypto encyclopedia and news site. We explain how Bitcoin, Ethereum, DeFi and Web3 work in plain language, and we keep every article free to read.`,
    'The site is supported by advertising, which pays for hosting and writing. Ads never decide what we cover.'] },
  contact: { title: 'Contact', text: [`Questions, corrections or advertising enquiries: ${SITE.email}.`] },
  privacy: { title: 'Privacy Policy', text: [
    'We collect only what is needed to run the site: account details if you register (email, display name), and your comments and likes.',
    'Advertising partners may set cookies or use identifiers to show and measure ads. Ads load only after you accept cookies; you can decline and still read everything.',
    'We do not sell your personal data. To delete your account or comments, email us using the address on the Contact page.',
    'Review this policy with a legal adviser before launch and add each ad network you use by name.'] },
  terms: { title: 'Terms of Use', text: [
    'Content is provided for information only. Registered users are responsible for the comments they post, and we may remove comments that break the rules.',
    'Articles may be updated or corrected at any time.'] },
  disclaimer: { title: 'Financial Disclaimer', text: [
    'Nothing on this site is financial, investment, tax or legal advice. Crypto assets are volatile and you can lose money. Do your own research and consult a qualified adviser.'] }
};
