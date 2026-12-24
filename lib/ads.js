// Paste each network's embed code into `html` (A-Ads, Adsterra, Bitmedia, Coinzilla, AdSense...).
const unit = `<!-- BEGIN AADS AD UNIT 2467127 -->

<div id="frame" style="width: 100%;margin: auto;position: relative; z-index: 99998;">
          <iframe data-aa='2467127' src='//acceptable.a-ads.com/2467127/?size=Adaptive'
                            style='border:0; padding:0; width:70%; height:auto; overflow:hidden;display: block;margin: auto'></iframe>
        </div>

<!-- END AADS AD UNIT 2467127 -->`;
// Empty html = slot stays blank. Sizes reserve space so the page never jumps.
// Example (A-Ads): html: '<iframe data-aa="123456" src="//acceptable.a-ads.com/123456" style="border:0;width:100%;height:100%"></iframe>'
export const REQUIRE_CONSENT = true; // ads load only after the visitor accepts cookies (safest for EU/UK readers)
const slot = (desktop, mobile) => ({ desktop, mobile: mobile || desktop });
export const ADS = {
  header:    slot({ w: 728, h: 90,  html: '' }, { w: 320, h: 50,  html: '' }),
  inArticle: slot({ w: 300, h: 250, html: '' }),
  sidebar:   slot({ w: 300, h: 250, html: '' }),
  footer:    slot({ w: 728, h: 90,  html: '' }, { w: 320, h: 50,  html: '' })
};
