/* Pricing showcase effects (DW phase 3). Only touches .plan-card and .btn-start-free. Respects prefers-reduced-motion. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cards = [].slice.call(document.querySelectorAll(".plan-card"));
  if (!cards.length) return;

  // Entrance, staggered. Content is visible without JS; hiding only happens once this script runs.
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("pc-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, i = cards.indexOf(el);
        el.style.animationDelay = Math.min(i, 5) * 80 + "ms, 0ms";
        el.classList.add("pc-in");
        io.unobserve(el);
        countUp(el);
      });
    }, { threshold: 0.15 });
    cards.forEach(function (c) { io.observe(c); });
    // Safety: never leave a card hidden.
    setTimeout(function () { cards.forEach(function (c) { c.classList.add("pc-in"); }); }, 2500);
  } else {
    cards.forEach(function (c) { c.classList.add("pc-anim"); });
  }

  function countUp(card) {
    var el = card.querySelector("[data-count]");
    if (!el || reduce || el.dataset.done) return;
    el.dataset.done = "1";
    var target = parseInt(el.dataset.count, 10);
    if (!(target > 0)) return;
    var start = performance.now(), dur = 900;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = "\u00a3" + Math.round(target * e).toLocaleString("en-GB");
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  cards.forEach(function (card) {
    if (fine && !reduce) {
      var raf = 0, px = 0, py = 0;
      card.addEventListener("pointermove", function (e) {
        px = e.clientX; py = e.clientY;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = card.getBoundingClientRect();
          var x = (px - r.left) / r.width, y = (py - r.top) / r.height;
          card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
          card.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
          card.style.setProperty("--rx", ((0.5 - y) * 7).toFixed(2) + "deg");
        });
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--mx", "50%"); card.style.setProperty("--my", "30%");
      });
    } else {
      // Touch: press glow instead of tilt.
      card.addEventListener("pointerdown", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
        card.classList.add("is-pressed");
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
        card.addEventListener(ev, function () { card.classList.remove("is-pressed"); });
      });
    }
  });

  // Start Free: burst of light from the tap point.
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target.closest && e.target.closest(".btn-start-free");
    if (!btn || reduce) return;
    var r = btn.getBoundingClientRect();
    var s = document.createElement("span");
    s.className = "sf-burst";
    s.setAttribute("aria-hidden", "true");
    s.style.left = e.clientX - r.left + "px";
    s.style.top = e.clientY - r.top + "px";
    btn.appendChild(s);
    setTimeout(function () { s.remove(); }, 700);
  });
})();

/* Glass buttons and card hover/press effects: sheen, sparkles, active edge. */
(function () {
  var cards = [].slice.call(document.querySelectorAll(".plan-card"));
  cards.forEach(function (card) {
    if (!card.querySelector(".pc-sheen")) {
      var a = document.createElement("span"), b = document.createElement("span");
      a.className = "pc-sheen"; b.className = "pc-spark";
      a.setAttribute("aria-hidden", "true"); b.setAttribute("aria-hidden", "true");
      card.appendChild(a); card.appendChild(b);
    }
    var release;
    function setPos(e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    }
    card.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { setPos(e); card.classList.add("is-active"); } });
    card.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") setPos(e); });
    card.addEventListener("pointerleave", function () { card.classList.remove("is-active"); });
    function press(e) {
      if (e.pointerType === "mouse") return;
      clearTimeout(release);
      setPos(e);
      card.classList.add("is-active");
    }
    function lift() {
      clearTimeout(release);
      release = setTimeout(function () { card.classList.remove("is-active"); }, 650);
    }
    card.addEventListener("pointerdown", press);
    card.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (t) press({ pointerType: "touch", clientX: t.clientX, clientY: t.clientY }); }, { passive: true });
    ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach(function (ev) { card.addEventListener(ev, lift, { passive: true }); });
  });
  // Touch feedback on the Start Free button: light sweep while pressed.
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target.closest && e.target.closest(".btn-start-free");
    if (!btn || e.pointerType === "mouse") return;
    btn.classList.add("is-touch");
  });
  ["pointerup", "pointercancel"].forEach(function (ev) {
    document.addEventListener(ev, function () {
      setTimeout(function () { [].slice.call(document.querySelectorAll(".btn-start-free.is-touch")).forEach(function (b) { b.classList.remove("is-touch"); }); }, 700);
    });
  });
})();
