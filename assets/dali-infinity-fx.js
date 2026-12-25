/* DALI Infinity: shared motion layer for www (Project Infinity, Wave 1).
   Progressive enhancement only. No network requests, storage or tracking.
   Content is complete and visible without this file. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, mm = window.matchMedia;
  if (!mm || !("IntersectionObserver" in window)) return;
  var reduce = mm("(prefers-reduced-motion: reduce)").matches;
  var fine = mm("(hover: hover) and (pointer: fine)").matches;
  var net = navigator.connection || {};
  var weak = net.saveData || /(^|-)2g$/.test(net.effectiveType || "") ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  var tier = reduce || weak ? "lite" : (fine && window.innerWidth >= 1024 ? "premium" : "balanced");
  root.setAttribute("data-inf", tier);
  function $$(s) { return [].slice.call(d.querySelectorAll(s)); }
  function mk(tag, cls) { var e = d.createElement(tag); e.className = cls; e.setAttribute("aria-hidden", "true"); return e; }

  /* Pause animation that nobody can see */
  /* Hold animations with the Web Animations API instead of a page-wide CSS rule.
     The old rule (.inf-off *, html.inf-hidden *) matched every element, so switching it on
     forced a style recalculation of the whole page during load. Pausing only the animations
     that are actually running keeps the same visual result without that cost. */
  var held = typeof Set === "function" ? new Set() : null;
  function syncHeld() {
    if (!held || !d.getAnimations) return;
    var list = d.getAnimations();
    for (var i = 0; i < list.length; i++) {
      var a = list[i], t = a.effect && a.effect.target;
      if (!t) continue;
      var off = d.hidden || (t.closest && t.closest(".inf-off"));
      if (off) { if (a.playState === "running") { a.pause(); held.add(a); } }
      else if (held.has(a)) { held.delete(a); if (a.playState === "paused") a.play(); }
    }
    if (held.size > 200) held.forEach(function (a) { if (a.playState === "idle" || a.playState === "finished") held.delete(a); });
  }
  var syncQ = 0;
  function queueSync() { if (!syncQ) syncQ = requestAnimationFrame(function () { syncQ = 0; syncHeld(); }); }
  var pause = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("inf-off", !e.isIntersecting); });
    syncHeld();
  }, { rootMargin: "120px" });
  $$("main > section, .site-footer").forEach(function (s) { pause.observe(s); });
  d.addEventListener("visibilitychange", function () { root.classList.toggle("inf-hidden", d.hidden); syncHeld(); });
  /* Animations that start later inside an off screen section (or while the tab is hidden) are held too */
  d.addEventListener("animationstart", function (e) { if (d.hidden || (e.target.closest && e.target.closest(".inf-off"))) queueSync(); }, true);

  if (reduce) return;

  /* Featured cards without a ring get one */
  $$("main .plan-card.plan-included, main .hero-product .side-card").forEach(function (c) {
    if (c.querySelector(":scope > .fx-ring, :scope > .inf-ring")) return;
    if (getComputedStyle(c).position === "static") c.classList.add("inf-rel");
    var r = mk("span", "inf-ring"); r.appendChild(mk("i", ""));
    c.appendChild(r);
    var b = c.getBoundingClientRect();
    r.style.setProperty("--inf-d", Math.ceil(Math.hypot(b.width, b.height) + 8) + "px");
  });

  /* Scroll reveals: only hide blocks that start below the fold, and never leave one behind */
  var waiting = $$("main .dc-col, main .faq details, main .roadmap li").filter(function (el) {
    return !el.closest(".fx-rv, .dds-reveal, .hero") && !el.classList.contains("fx-rv") && el.getBoundingClientRect().top > window.innerHeight;
  });
  if (waiting.length) {
    var show = function (el) {
      rv.unobserve(el);
      el.classList.add("inf-in");
      setTimeout(function () { el.classList.remove("inf-rv", "inf-in"); el.style.removeProperty("--inf-delay"); }, 1400);
    };
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.bottom < 0) show(e.target); });
    }, { rootMargin: "0px 0px -6% 0px" });
    waiting.forEach(function (el, i) {
      el.style.setProperty("--inf-delay", ((i % 3) * 0.07).toFixed(2) + "s");
      el.classList.add("inf-rv");
      rv.observe(el);
    });
    window.addEventListener("beforeprint", function () { waiting.forEach(show); });
  }

  if (!fine || tier === "lite") return;

  /* Pointer light and a small magnetic pull on primary buttons */
  var SEL = ".btn-primary, .dds-btn-primary, .dsa-try-run";
  var current = null, raf = 0, x = 0, y = 0, light = null;
  if (tier === "premium") { light = mk("div", "inf-light"); d.body.appendChild(light); }
  function release() { if (current) { current.style.translate = ""; current = null; } }
  function frame() {
    raf = 0;
    if (light) { light.style.transform = "translate3d(" + x + "px," + y + "px,0)"; light.classList.add("is-on"); }
    if (!current) return;
    var b = current.getBoundingClientRect(), g = current.querySelector(":scope > .inf-glint > i");
    if (g) g.style.transform = "translate3d(" + (x - b.left) + "px," + (y - b.top) + "px,0)";
    if (tier === "premium") {
      var dx = ((x - b.left) / b.width - 0.5) * 6, dy = ((y - b.top) / b.height - 0.5) * 4;
      current.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
    }
  }
  d.addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    var t = e.target.closest ? e.target.closest(SEL) : null;
    if (t !== current) {
      release();
      current = t;
      if (t && !t.querySelector(":scope > .inf-glint")) {
        if (getComputedStyle(t).position === "static") t.classList.add("inf-btn"); else t.classList.add("inf-btn");
        var s = mk("span", "inf-glint"); s.appendChild(mk("i", "")); t.appendChild(s);
      }
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
  d.addEventListener("pointerleave", function () { release(); if (light) light.classList.remove("is-on"); });

  /* If this machine cannot hold a smooth frame rate, step down a tier */
  if (tier === "premium") window.addEventListener("load", function () {
    setTimeout(function () {
      if (d.hidden) return;
      var times = [], last = 0;
      function sample(t) {
        if (last) times.push(t - last);
        last = t;
        if (times.length < 45) return requestAnimationFrame(sample);
        times.sort(function (a, b) { return a - b; });
        if (times[22] > 30) { tier = "balanced"; root.setAttribute("data-inf", tier); release(); if (light) { light.remove(); light = null; } }
      }
      requestAnimationFrame(sample);
    }, 1500);
  });
})();
