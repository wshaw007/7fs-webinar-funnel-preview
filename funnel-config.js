/*!
 * 7 Figure Society — Funnel Configuration (funnel-config.js)
 * Single place to swap production URLs and timings. PLACEHOLDERS must be replaced before launch.
 */
window.SFS_FUNNEL = {
  checkout: {
    // Whop / Stripe hosted checkout URLs — DISTINCT plans (upgrade #4: real split-pay, not duplicate links)
    full:  "https://whop.com/checkout/REPLACE_7FS_DIY_FULL",   // DIY $997 Full Pay (swap for the live $997 plan URL)
    split: "https://whop.com/checkout/REPLACE_7FS_DIY_SPLIT",
    dfy:   "https://whop.com/checkout/REPLACE_7FS_DFY",   // Done-For-You tier — $1,997 Full Pay (confirmed Dec 23)
    dfySplit: "https://whop.com/checkout/REPLACE_7FS_DFY_SPLIT_3X797",   // Done-For-You split-pay — 3 × $797 (confirmed Dec 23)
    bump:  "https://whop.com/checkout/REPLACE_7FS_ORDER_BUMP"
  },
  // Calendly "Purchase Support" rescue call (card declined / financing help)
  calendlySupport: "https://calendly.com/REPLACE_7FS/purchase-support",
  // AEvent JIT room embed / HLS playlist
  aevent: { embedUrl: "AEVENT_ROOM_EMBED_URL", hlsUrl: "AEVENT_HLS_M3U8_URL" },
  // rev4 scarcity (Omega-reference match): 33 partner spots per intake, DFY tier only for the first 10 buyers
  scarcity: { partnerSpots: 33, dfyFirstBuyers: 10, charityPartner: "[CHARITY PARTNER — WARREN TO CONFIRM]" },
  pricing: { dfy: 1997,   // DFY $1,997 Full Pay (confirmed by owner Dec 23)
             full: 997, splitEach: 397, splitCount: 3, splitTotal: 1191, savings: 194,   // DIY $997 Full Pay; DIY split 3 × $397 = $1,191 and Save $194 — confirmed by Warren Dec 23
             dfySplitEach: 797, dfySplitTotal: 2391, dfySavings: 394,               // DFY split 3 × $797 = $2,391, Save $394 — confirmed by Warren Dec 23
             splitConfirmed: true, bump: 147 },
  webinar: {
    durationSec: 5400,   // 90:00 runtime (webinar script v2)
    offerDropSec: 3240,  // 54:00 — offer drop sync (sticky CTA + offer drawer + pinned Chat Drop #6)
    rescueSec: 3420,     // 57:00 — first Calendly payment-support rescue prompt (second at 73:00 / 4380s, v2)
    sawPitchSec: 3240    // 54:00 — "saw pitch" segmentation threshold (offer drop)
  },
  replay: { windowHours: 48 }
};
