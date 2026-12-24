// Paste each network's embed code into `html`. Empty html = slot is hidden.
// Sizes reserve space so the page never jumps.
export const REQUIRE_CONSENT = true; // ads load only after the visitor accepts cookies

// A-Ads unit 2467127, sized to fit each slot
const unit = (w, h) =>
  `<iframe data-aa='2467127' src='https://acceptable.a-ads.com/2467127/?size=Adaptive' style='border:0;padding:0;width:${w}px;height:${h}px;overflow:hidden;display:block;margin:auto'></iframe>`;

const slot = (desktop, mobile) => ({ desktop, mobile: mobile || desktop });

export const ADS = {
  header:    slot({ w: 728, h: 90,  html: unit(728, 90) }, { w: 320, h: 50, html: unit(320, 50) }),
  inArticle: slot({ w: 300, h: 250, html: '' }),
  sidebar:   slot({ w: 300, h: 250, html: '' }),
  footer:    slot({ w: 728, h: 90,  html: unit(728, 90) }, { w: 320, h: 50, html: unit(320, 50) })
};