// Paste each network's embed code into `html`. Empty html = slot is hidden.
export const REQUIRE_CONSENT = true; // ads load only after the visitor accepts cookies

// Unit 2467127: banner, sized per slot
const banner = (w, h) =>
  `<iframe data-aa='2467127' src='https://acceptable.a-ads.com/2467127/?size=Adaptive' style='border:0;padding:0;width:${w}px;height:${h}px;overflow:hidden;display:block;margin:auto'></iframe>`;

// Unit 2467132: 300x250 rectangle
const rect = `<iframe data-aa='2467132' src='https://ad.a-ads.com/2467132/?size=300x250' style='border:0;padding:0;width:300px;height:250px;overflow:hidden;display:block;margin:auto'></iframe>`;

const slot = (desktop, mobile) => ({ desktop, mobile: mobile || desktop });

export const ADS = {
  header:    slot({ w: 728, h: 90,  html: banner(728, 90) }, { w: 320, h: 50, html: banner(320, 50) }),
  inArticle: slot({ w: 300, h: 250, html: rect }),
  sidebar:   slot({ w: 300, h: 250, html: rect }),
  footer:    slot({ w: 728, h: 90,  html: '' }, { w: 320, h: 50, html: '' })
};