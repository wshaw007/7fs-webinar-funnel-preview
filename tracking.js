/*!
 * 7 Figure Society — Funnel Tracking & Attribution Layer (tracking.js)
 * ---------------------------------------------------------------------------
 * Upgrade #1 "Full-Funnel Attribution": captures RedTrack clickid, Meta fbp/fbc,
 * Google gclid/gbraid/wbraid and UTMs on first touch, stores them in a
 * first-party cookie (sfs_attr, 90 days) + localStorage, and forwards them on
 * every internal link and every outbound checkout / Calendly / AEvent URL.
 *
 * Events wired: Lead (registration), ViewContent (room join), SawPitch
 * (custom, pitch reached), InitiateCheckout (checkout click), Schedule
 * (payment-support / Calendly click), AddToCart (order bump), ReplayView.
 *
 * PLACEHOLDERS — fill before production:
 *   META_PIXEL_ID, GOOGLE_ADS_ID, GOOGLE_ADS_LEAD_LABEL, REDTRACK_DOMAIN,
 *   CAPI_ENDPOINT (server route that forwards to Meta CAPI with hashed PII).
 * Pixels are NOT loaded while IDs are placeholders, so the prototype runs with
 * zero third-party requests and zero console errors.
 */
(function () {
  "use strict";

  var CONFIG = {
    META_PIXEL_ID: "META_PIXEL_ID",
    GOOGLE_ADS_ID: "AW-XXXXXXXXXX",
    GOOGLE_ADS_LEAD_LABEL: "LEAD_LABEL",
    GOOGLE_ADS_PURCHASE_LABEL: "PURCHASE_LABEL",
    REDTRACK_DOMAIN: "",            // e.g. "track.7figuresociety.com" (RedTrack custom domain)
    CAPI_ENDPOINT: "",              // e.g. "/api/capi"
    COOKIE_NAME: "sfs_attr",
    COOKIE_DAYS: 90,
    DEBUG: /[?&]debug_tracking=1/.test(location.search)
  };

  var KEYS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id",
    "clickid", "rtkcid", "fbclid", "fbp", "fbc", "gclid", "gbraid", "wbraid",
    "aff_id", "sub1", "sub2", "sub3", "sub4", "sub5"
  ];

  /* ---------------- storage helpers ---------------- */
  function isPlaceholder(v) { return !v || /X{4,}|_ID$|_LABEL$/.test(v); }
  function readCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/[.$?*|{}()\[\]\\/+^]/g, "\$&") + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }
  function writeCookie(name, value, days) {
    var exp = new Date(Date.now() + days * 864e5).toUTCString();
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = name + "=" + encodeURIComponent(value) + "; expires=" + exp + "; path=/; SameSite=Lax" + secure;
  }
  function loadAttr() {
    var raw = readCookie(CONFIG.COOKIE_NAME);
    if (!raw) { try { raw = localStorage.getItem(CONFIG.COOKIE_NAME); } catch (e) {} }
    try { return raw ? JSON.parse(raw) : {}; } catch (e) { return {}; }
  }
  function saveAttr(attr) {
    var raw = JSON.stringify(attr);
    writeCookie(CONFIG.COOKIE_NAME, raw, CONFIG.COOKIE_DAYS);
    try { localStorage.setItem(CONFIG.COOKIE_NAME, raw); } catch (e) {}
  }

  /* ---------------- capture ---------------- */
  function capture() {
    var attr = loadAttr();
    var qs = new URLSearchParams(location.search);
    KEYS.forEach(function (k) {
      var v = qs.get(k);
      if (v) attr[k] = v.slice(0, 250);
    });
    // RedTrack sometimes passes the click id as "rtkclickid" or in the path; normalise to clickid.
    if (!attr.clickid && (qs.get("rtkclickid") || attr.rtkcid)) attr.clickid = qs.get("rtkclickid") || attr.rtkcid;

    // Meta browser cookies
    var fbp = readCookie("_fbp"); if (fbp) attr.fbp = fbp;
    var fbc = readCookie("_fbc"); if (fbc) attr.fbc = fbc;
    if (!attr.fbc && attr.fbclid) attr.fbc = "fb.1." + Date.now() + "." + attr.fbclid;

    if (!attr.first_seen) attr.first_seen = new Date().toISOString();
    if (!attr.landing_page) attr.landing_page = location.pathname + location.search;
    if (!attr.referrer && document.referrer) attr.referrer = document.referrer.slice(0, 250);
    saveAttr(attr);
    return attr;
  }

  function eventId() {
    return "sfs-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  /* ---------------- pixel loaders (skipped while placeholders) ---------------- */
  function loadMeta() {
    if (isPlaceholder(CONFIG.META_PIXEL_ID) || window.fbq) return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", CONFIG.META_PIXEL_ID);
    window.fbq("track", "PageView");
  }
  function loadGoogle() {
    if (isPlaceholder(CONFIG.GOOGLE_ADS_ID) || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CONFIG.GOOGLE_ADS_ID);
    var s = document.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.GOOGLE_ADS_ID);
    document.head.appendChild(s);
  }

  /* ---------------- CAPI helper ---------------- */
  // Sends the same event_id used by the browser pixel so Meta deduplicates.
  function sendCAPI(name, params, id, user) {
    if (!CONFIG.CAPI_ENDPOINT) return;
    var attr = loadAttr();
    var body = JSON.stringify({
      event_name: name, event_id: id, event_time: Math.floor(Date.now() / 1000),
      event_source_url: location.href, custom_data: params || {},
      user_data: Object.assign({ fbp: attr.fbp, fbc: attr.fbc, client_user_agent: navigator.userAgent }, user || {}),
      attribution: attr
    });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(CONFIG.CAPI_ENDPOINT, new Blob([body], { type: "application/json" }));
      else fetch(CONFIG.CAPI_ENDPOINT, { method: "POST", body: body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  // RedTrack S2S: conversions are normally posted server-side (Whop/Stripe webhook -> RedTrack postback)
  // using the stored clickid. This helper exposes it for that hand-off.
  function redtrackClickId() { var a = loadAttr(); return a.clickid || a.rtkcid || null; }

  /* ---------------- public track API ---------------- */
  var META_STANDARD = { Lead: 1, ViewContent: 1, InitiateCheckout: 1, Schedule: 1, Purchase: 1, AddToCart: 1, CompleteRegistration: 1, PageView: 1 };
  var log = [];
  function track(name, params, user) {
    params = Object.assign({ content_name: "7 Figure Society Webinar" }, params || {});
    var id = eventId();
    if (window.fbq) {
      if (META_STANDARD[name]) window.fbq("track", name, params, { eventID: id });
      else window.fbq("trackCustom", name, params, { eventID: id });
    }
    if (window.gtag) {
      if (user && (user.email || user.phone)) {
        // Google Ads Enhanced Conversions: gtag hashes the user-provided data client-side.
        window.gtag("set", "user_data", { email: user.email || undefined, phone_number: user.phone || undefined });
      }
      var label = name === "Lead" ? CONFIG.GOOGLE_ADS_LEAD_LABEL : name === "Purchase" ? CONFIG.GOOGLE_ADS_PURCHASE_LABEL : null;
      if (label && !isPlaceholder(CONFIG.GOOGLE_ADS_ID) && !isPlaceholder(label)) {
        window.gtag("event", "conversion", Object.assign({ send_to: CONFIG.GOOGLE_ADS_ID + "/" + label }, params));
      }
      window.gtag("event", name, params);
    }
    sendCAPI(name, params, id, user);
    var entry = { event: name, event_id: id, params: params, at: new Date().toISOString() };
    log.push(entry);
    try { sessionStorage.setItem("sfs_events", JSON.stringify(log.slice(-50))); } catch (e) {}
    if (CONFIG.DEBUG) console.info("[SFS tracking]", entry);
    document.dispatchEvent(new CustomEvent("sfs:track", { detail: entry }));
    return id;
  }

  /* ---------------- link decoration / pass-through ---------------- */
  function decorate(url) {
    try {
      var u = new URL(url, location.href);
      if (!/^https?:$/.test(u.protocol)) return url;
      var attr = loadAttr();
      KEYS.concat(["fbclid"]).forEach(function (k) {
        if (attr[k] && !u.searchParams.has(k)) u.searchParams.set(k, attr[k]);
      });
      return u.toString();
    } catch (e) { return url; }
  }
  function decorateAll(root) {
    (root || document).querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(href)) return;
      a.setAttribute("href", decorate(href));
    });
  }
  function go(url) { location.href = decorate(url); }

  /* ---------------- hidden form fields ---------------- */
  function fillHiddenFields(form) {
    var attr = loadAttr();
    KEYS.concat(["landing_page", "referrer", "first_seen"]).forEach(function (k) {
      if (!attr[k]) return;
      var input = form.querySelector('input[name="' + k + '"]');
      if (!input) { input = document.createElement("input"); input.type = "hidden"; input.name = k; form.appendChild(input); }
      input.value = attr[k];
    });
  }

  /* ---------------- declarative click tracking ---------------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]");
    if (!el) return;
    var params = {};
    if (el.dataset.value) { params.value = Number(el.dataset.value); params.currency = "USD"; }
    if (el.dataset.plan) params.plan = el.dataset.plan;
    track(el.dataset.track, params);
  }, true);

  var attribution = capture();
  loadMeta();
  loadGoogle();

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    decorateAll();
    document.querySelectorAll("form[data-capture-attribution]").forEach(fillHiddenFields);
    var page = document.body.dataset.page;
    if (page) track("PageView", { page: page });
  });

  window.SFS = {
    config: CONFIG, track: track, attribution: function () { return loadAttr(); },
    decorate: decorate, decorateAll: decorateAll, go: go, fillHiddenFields: fillHiddenFields,
    redtrackClickId: redtrackClickId, events: function () { return log.slice(); }
  };
})();
