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
    // The living wordmark names its shine dali-shine-glide; accept both so each shine ends and the next one can start.
    if (e.animationName !== "dali-shine-sweep" && e.animationName !== "dali-shine-glide") return;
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
