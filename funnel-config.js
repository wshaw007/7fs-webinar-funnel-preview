/*!
 * 7 Figure Society — Funnel Configuration (funnel-config.js)
 * Single place to swap production URLs and timings. PLACEHOLDERS must be replaced before launch.
 */
window.SFS_FUNNEL = {
  checkout: {
    // Whop / Stripe hosted checkout URLs — DISTINCT plans (upgrade #4: real split-pay, not duplicate links)
    full:  "https://whop.com/checkout/REPLACE_7FS_FULL_PAY_1997",
    split: "https://whop.com/checkout/REPLACE_7FS_SPLIT_3X797",
    bump:  "https://whop.com/checkout/REPLACE_7FS_ORDER_BUMP"
  },
  // Calendly "Purchase Support" rescue call (card declined / financing help)
  calendlySupport: "https://calendly.com/REPLACE_7FS/purchase-support",
  // AEvent JIT room embed / HLS playlist
  aevent: { embedUrl: "AEVENT_ROOM_EMBED_URL", hlsUrl: "AEVENT_HLS_M3U8_URL" },
  pricing: { full: 1997, splitEach: 797, splitCount: 3, splitTotal: 2391, savings: 394, bump: 147 },
  webinar: {
    durationSec: 6120,   // 102:00 runtime (Warren-approved rebalance)
    offerDropSec: 3240,  // 54:00 — offer drop sync (sticky CTA + offer drawer + pinned Chat Drop #5)
    rescueSec: 3420,     // 57:00 — first Calendly payment-support rescue prompt (second at 74:00 / 4440s)
    sawPitchSec: 3240    // 54:00 — "saw pitch" segmentation threshold (offer drop)
  },
  replay: { windowHours: 48 }
};
