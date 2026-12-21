/* DALI FX layer (owner makeover, upgraded 21 Dec 2026: iridescent plasma borders, holographic prism sweeps & kinetic neural conduits).
   Progressive enhancement only. No network requests, storage or tracking.
   Animates transform and opacity, one canvas at most per page, everything pauses off screen and when the tab is hidden. */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var main = d.querySelector("main");
  if (!main) return;
  function $$(s, el) { return [].slice.call((el || d).querySelectorAll(s)); }
  function mk(tag, cls, kids) { var e = d.createElement(tag); e.className = cls; e.setAttribute("aria-hidden", "true"); for (var i = 0; i < (kids || 0); i++) e.appendChild(d.createElement("i")); return e; }
  function host(el, iso) { if (getComputedStyle(el).position === "static") el.classList.add("fx-rel"); if (iso) el.classList.add("fx-iso"); }

  /* Off screen pause for animated hosts */
  var pauseIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("fx-off", !e.isIntersecting); }); }, { rootMargin: "80px" });

  /* Aurora behind heroes (when the page has no WebGL hero of its own) and key sections */
  var hasGL = !!d.querySelector('script[src*="fx-home"]');
  var auroraHosts = $$("main > section.hero, main > section.w3-hero, main .band-hero, #ecosystem, #get-started, #brand, #membership, #community");
  auroraHosts.forEach(function (s) {
    if (hasGL && s.classList.contains("w3-hero")) return;
    host(s, true);
    var a = mk("div", "fx-aurora" + (s.classList.contains("hero") || s.classList.contains("w3-hero") ? "" : " fx-aurora-soft"), 3);
    s.insertBefore(a, s.firstChild);
    pauseIO.observe(s);
  });

  /* Footer starfield */
  var foot = d.querySelector(".site-footer");
  if (foot) { host(foot, true); foot.insertBefore(mk("div", "fx-stars"), foot.firstChild); pauseIO.observe(foot); }

  /* Dual-pole iridescent plasma borders on flagship, product, panel and pricing cards */
  var ringSel = "main .product-card, main .plan-card, main .w3-card, main .w3-panel, main .ah-hub-card";
  $$(ringSel).forEach(function (c, i) {
    if (c.closest(".eco, .dsa-panel, .xc-hero")) return;
    host(c);
    var r = mk("span", "fx-ring", 1);
    r.style.setProperty("--fx-ph", (-((i * 1.7) % 10)).toFixed(2) + "s");
    c.appendChild(r);
    var b = c.getBoundingClientRect();
    r.style.setProperty("--fx-dg", Math.ceil(Math.hypot(b.width, b.height) + 8) + "px");
    pauseIO.observe(c);
  });

  /* Holographic prism light sweeps across glass cards and panels */
  if (!reduce) {
    var holoSel = "main .product-card, main .plan-card, main .w3-card, main .w3-panel, main .ah-hub-card, main .na-panel";
    $$(holoSel).forEach(function (c, i) {
      if (c.closest(".eco, .dsa-panel, .xc-hero")) return;
      host(c);
      var h = mk("span", "fx-holo", 1);
      h.style.setProperty("--fx-hd", (9.5 + (i % 4) * 1.35).toFixed(2) + "s");
      h.style.setProperty("--fx-hl", (((i * 1.9) % 7.5)).toFixed(2) + "s");
      c.appendChild(h);
      pauseIO.observe(c);
    });
  }

  /* DALI BOOK sample booking page: pause the slot pulse and shine while off screen */
  $$(".book-cal").forEach(function (c) { pauseIO.observe(c); });

  /* Kinetic neural energy conduits between sections */
  $$("main > section.section").forEach(function (s, i) {
    var prev = s.previousElementSibling;
    if (!prev || prev.tagName !== "SECTION") return;
    host(s);
    var ln = mk("span", "fx-line");
    ln.style.setProperty("--fx-ld", ((i * 1.1) % 4.5).toFixed(2) + "s");
    s.appendChild(ln);
    pauseIO.observe(s);
  });

  /* Spotlight glass cards, with a gentle tilt on pointer devices */
  var spotSel = "main .card:not(.eco):not(.plan-card), main .w3-card, main .ah-hub-card, main .w3-panel, main .na-panel";
  $$(spotSel).forEach(function (c) {
    if (c.closest(".eco")) return;
    host(c);
    c.appendChild(mk("span", "fx-spot", 1));
    var tilt = fine && !reduce && c.matches(".product-card, .w3-card, .ah-hub-card");
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, px = 0, py = 0, on = false;
    function frame() {
      raf = 0;
      c.style.setProperty("--fx-x", px + "px");
      c.style.setProperty("--fx-y", py + "px");
      if (!tilt) return;
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      if (on || Math.abs(cx) > 0.02 || Math.abs(cy) > 0.02) {
        c.style.transform = "perspective(900px) rotateX(" + cy.toFixed(2) + "deg) rotateY(" + cx.toFixed(2) + "deg)";
        raf = requestAnimationFrame(frame);
      } else c.style.transform = "";
    }
    function move(e) {
      var b = c.getBoundingClientRect();
      px = e.clientX - b.left; py = e.clientY - b.top;
      tx = ((px / b.width) - 0.5) * 6; ty = -((py / b.height) - 0.5) * 6;
      if (!raf) raf = requestAnimationFrame(frame);
    }
    if (fine) {
      c.addEventListener("pointerenter", function (e) { on = true; c.classList.add("fx-lit"); move(e); });
      c.addEventListener("pointermove", move, { passive: true });
      c.addEventListener("pointerleave", function () { on = false; tx = ty = 0; c.classList.remove("fx-lit"); if (!raf) raf = requestAnimationFrame(frame); });
    } else {
      var t = 0;
      c.addEventListener("pointerdown", function (e) { move(e); c.classList.add("fx-lit"); clearTimeout(t); }, { passive: true });
      ["pointerup", "pointercancel"].forEach(function (ev) { c.addEventListener(ev, function () { clearTimeout(t); t = setTimeout(function () { c.classList.remove("fx-lit"); }, 700); }, { passive: true }); });
    }
  });

  if (reduce) return;

  /* Scroll reveal choreography with staggered timing */
  var rvSel = "main h2:not(.footer-h), main .card:not(.plan-card), main .w3-card:not(.dds-reveal), main .ah-hub-card:not(.dds-reveal), main .na-tile, main .eco-node";
  var groups = new Map();
  var vh = window.innerHeight;
  $$(rvSel).forEach(function (el) {
    if (el.classList.contains("dds-reveal") || el.closest(".dds-reveal") || el.closest(".hero, .w3-hero, .product-hero")) return;
    if (el.getBoundingClientRect().top < vh * 0.9) return;
    var p = el.parentElement, n = groups.get(p) || 0; groups.set(p, n + 1);
    el.style.setProperty("--fx-d", (Math.min(n, 5) * 0.08).toFixed(2) + "s");
    el.classList.add("fx-rv");
    if (el.tagName === "H2") el.classList.add("fx-h");
  });
  $$("main h2:not(.footer-h)").forEach(function (h) { if (!h.classList.contains("fx-h") && !h.closest(".hero, .w3-hero")) h.classList.add("fx-h"); });
  root.classList.add("fx-ready");
  var rvIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; el.classList.add("fx-in"); rvIO.unobserve(el);
      if (el.classList.contains("fx-rv")) el.addEventListener("transitionend", function done(ev) { if (ev.propertyName !== "translate") return; el.classList.remove("fx-rv"); el.removeEventListener("transitionend", done); });
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  $$(".fx-rv, .fx-h, .fx-line").forEach(function (el) { rvIO.observe(el); });

  /* Scroll progress bar, one rAF per scroll burst */
  var bar = mk("div", ""); bar.id = "fx-progress"; d.body.appendChild(bar);
  var pending = false;
  function prog() { pending = false; var max = root.scrollHeight - window.innerHeight; bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4) + ")"; }
  window.addEventListener("scroll", function () { if (!pending) { pending = true; requestAnimationFrame(prog); } }, { passive: true });
  prog();

  /* Magnetic primary buttons, desktop only */
  if (fine) $$(".btn-primary, .header-cta").forEach(function (b) {
    var r2 = 0, mx = 0, my = 0;
    function f() { r2 = 0; b.style.translate = mx.toFixed(1) + "px " + my.toFixed(1) + "px"; }
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      mx = Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.18));
      my = Math.max(-5, Math.min(5, (e.clientY - r.top - r.height / 2) * 0.3));
      if (!r2) r2 = requestAnimationFrame(f);
    }, { passive: true });
    b.addEventListener("pointerleave", function () { mx = my = 0; b.style.translate = ""; });
  });

  /* Hero spark field: one small canvas, only where the page has no WebGL hero */
  var hero = !hasGL && d.querySelector("main > section.hero, main > section.w3-hero");
  if (hero) {
    host(hero, true);
    var cv = d.createElement("canvas"); cv.className = "fx-sparks"; cv.setAttribute("aria-hidden", "true");
    hero.insertBefore(cv, hero.children[1] || null);
    var ctx = cv.getContext("2d");
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    var cols = ["153,69,255", "0,194,255", "20,241,149", "255,255,255"], sprites = cols.map(function (c) {
      var s = d.createElement("canvas"); s.width = s.height = 32; var g = s.getContext("2d");
      var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(" + c + ",1)"); gr.addColorStop(0.25, "rgba(" + c + ",.55)"); gr.addColorStop(1, "rgba(" + c + ",0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return s;
    });
    var N = window.innerWidth < 700 ? 22 : 36, P = [];
    function size() { var b = hero.getBoundingClientRect(); W = b.width; H = b.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(p, init) { p.x = Math.random() * W; p.y = init ? Math.random() * H : H + 10; p.v = 0.12 + Math.random() * 0.35; p.s = 3 + Math.random() * 7; p.ph = Math.random() * 6.28; p.c = sprites[(Math.random() * 4) | 0]; return p; }
    size(); for (var i = 0; i < N; i++) P.push(spawn({}, true));
    var vis = false, rf = 0, last = 0;
    function tick(t) {
      rf = 0; if (!vis || d.hidden) return;
      rf = requestAnimationFrame(tick);
      if (t - last < 32) return; last = t;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
      for (var j = 0; j < P.length; j++) {
        var p = P[j]; p.y -= p.v; p.ph += 0.03; p.x += Math.sin(p.ph) * 0.25;
        if (p.y < -12) spawn(p, false);
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(p.ph * 0.7));
        ctx.drawImage(p.c, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
      }
    }
    function go() { if (vis && !d.hidden && !rf) rf = requestAnimationFrame(tick); }
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(hero);
    d.addEventListener("visibilitychange", go);
    var rt = 0; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 200); }, { passive: true });
  }
})();
