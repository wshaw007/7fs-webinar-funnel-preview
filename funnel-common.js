/*!
 * 7 Figure Society — Shared page behaviour (funnel-common.js)
 * Payment-support (Calendly) rescue modal used on offer / guarantee / replay pages.
 */
(function () {
  "use strict";
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var CFG = window.SFS_FUNNEL || {};
    var modal = document.getElementById("support-modal");
    if (modal && CFG.calendlySupport) {
      var link = document.getElementById("support-calendly");
      if (link) link.setAttribute("href", window.SFS ? window.SFS.decorate(CFG.calendlySupport) : CFG.calendlySupport);
    }
    function open() { if (!modal) return; modal.hidden = false; requestAnimationFrame(function () { modal.classList.add("open"); }); }
    function close() { if (!modal) return; modal.classList.remove("open"); setTimeout(function () { modal.hidden = true; }, 200); }
    document.addEventListener("click", function (e) {
      var s = e.target.closest("[data-support]");
      if (s) {
        e.preventDefault();
        if (modal) open();
        else if (CFG.calendlySupport) window.open(CFG.calendlySupport, "_blank", "noopener");
        return;
      }
      if (e.target.closest("[data-close-modal]") || (modal && e.target === modal)) close();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal && !modal.hidden) close(); });
  });
})();
