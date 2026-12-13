/* DALI glass shine: a one-shot white shine sweeps across DALI words while they are on screen.
   Only marks in the viewport can shine, at most 4 at once, and nothing runs with reduced motion. */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var MAX_ACTIVE = 2;
  var SHINE_MS = 2200;
  var TICK_MS = 380;
  // The top bar gets its own share of shines so it never waits behind the page.
  var MAX_TOP = 2;
  function isTop(el) { return !!el.closest("header, .eco-bar, .eco-strip"); }
  function count(top) { var n = 0; active.forEach(function (a) { if (isTop(a) === top) n++; }); return n; }
  var visible = new Set();
  var active = new Set();
  var nextAt = new WeakMap();
  var timer = 0;

  function candidates() {
    return Array.prototype.filter.call(document.querySelectorAll("span.dali-mark"), function (el) {
      return !el.classList.contains("dali-mark--on-btn");
    });
  }

  function shine(el, now) {
    el.classList.add("dali-shine");
    active.add(el);
    // Replay while it stays on screen, staggered per mark so a few shine at different moments.
    nextAt.set(el, now + SHINE_MS + 2200 + Math.random() * 1600);
  }

  function end(e) {
    var el = e.target;
    if (e.animationName !== "dali-shine-sweep") return;
    el.classList.remove("dali-shine");
    active.delete(el);
  }

  function tick() {
    timer = 0;
    if (mq.matches || document.hidden) return;
    var now = performance.now();
    {
      var ready = [];
      visible.forEach(function (el) {
        if (active.has(el)) return;
        var t = nextAt.get(el);
        if (t === undefined) { nextAt.set(el, now + 150 + Math.random() * 700); return; }
        if (now >= t) ready.push(el);
      });
      // Shuffle so the same marks do not always shine first.
      for (var i = ready.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = ready[i]; ready[i] = ready[j]; ready[j] = tmp; }
      while (ready.length) { var el = ready.pop(); var top = isTop(el); if (count(top) < (top ? MAX_TOP : MAX_ACTIVE)) shine(el, now); }
    }
    schedule();
  }

  function schedule() {
    if (!timer && visible.size && !document.hidden && !mq.matches) timer = setTimeout(tick, TICK_MS);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var el = en.target;
      if (en.isIntersecting) {
        visible.add(el);
      } else {
        visible.delete(el);
        // A shine that has started always finishes its full sweep.
        nextAt.delete(el);
      }
    });
    schedule();
  }, { threshold: 0.6 });

  function start() {
    candidates().forEach(function (el) {
      el.addEventListener("animationend", end);
      io.observe(el);
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (timer) { clearTimeout(timer); timer = 0; } }
    else schedule();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* DALI living wordmark seeding (separate from the shine scheduler above, which is untouched).
   Sets a duration, a negative start delay, a palette, a direction and a static fallback phase once per DALI word. No animation loop: the colour drift is pure CSS. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  var root = document.documentElement;
  if (!(window.CSS && CSS.registerProperty)) { root.classList.add("dm-legacy"); return; }
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var seed = (typeof window.DM_SEED === "number" ? window.DM_SEED : crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0;
  function rnd() { seed = (seed + 0x6D2B79F5) >>> 0; var t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  var base = Math.floor(rnd() * 3), n = 0, seen = new WeakSet();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("dm-off", !e.isIntersecting); });
  }, { rootMargin: "120px" });
  function setup(el) {
    var dur = 38 + rnd() * 32;
    el.style.setProperty("--dm-dur", dur.toFixed(1) + "s");
    el.style.setProperty("--dm-delay", "-" + (rnd() * dur).toFixed(2) + "s");
    el.style.setProperty("--dm-x", (rnd() * 200).toFixed(1) + "%");
    el.style.setProperty("--dm-dir", rnd() < 0.35 ? "reverse" : "normal");
    el.setAttribute("data-dm", "abc".charAt((base + n++) % 3));
    if (parseFloat(getComputedStyle(el).fontSize) >= 28) el.classList.add("dm-glow");
    io.observe(el);
  }
  function scan() {
    document.querySelectorAll("span.dali-mark").forEach(function (el) {
      if (seen.has(el) || el.classList.contains("dali-mark--on-btn") || el.closest('a[aria-current="page"]')) return;
      seen.add(el); setup(el);
    });
  }
  function apply() { root.classList.toggle("dm-on", !mq.matches); }
  scan(); apply();
  if (mq.addEventListener) mq.addEventListener("change", apply);
  window.addEventListener("load", scan);
})();
