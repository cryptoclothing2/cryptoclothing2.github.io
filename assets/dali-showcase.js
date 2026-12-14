/* DALI Plans Showcase. One light script: cycles the plans on repeat, pauses on hover, touch, focus, offscreen, a hidden tab or the pause button,
   and honours prefers-reduced-motion (no autoplay, arrows and bars still work). Animation itself is CSS (transform and opacity only). */
(function () {
  var root = document.getElementById("showcase");
  if (!root) return;
  var slides = [].slice.call(root.querySelectorAll(".sc-slide"));
  var chips = [].slice.call(root.querySelectorAll(".sc-chip"));
  var stage = root.querySelector(".sc-stage");
  var tiles = root.querySelectorAll(".sc-tiles");
  var live = root.querySelector(".sc-live");
  var pauseBtn = root.querySelector(".sc-pause");
  if (slides.length < 2) return;
  var rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var cur = 0, userPaused = false, hold = false, off = false, holdTimer = 0;

  root.classList.add("sc-ready");
  function syncMotion() { root.classList.toggle("sc-static", rm.matches); if (!rm.matches) { chips.forEach(function (c) { c.classList.remove("is-active"); }); void root.offsetWidth; chips[cur].classList.add("is-active"); } }
  function paused() { return userPaused || hold || off || document.hidden; }
  function sync() { root.classList.toggle("is-paused", paused()); }

  function go(n, dir, user) {
    n = (n + slides.length) % slides.length;
    if (n === cur) return;
    var old = slides[cur], next = slides[n];
    slides.forEach(function (s) { s.classList.remove("is-out-left", "is-out-right", "from-left"); });
    if (dir < 0) {
      next.classList.add("sc-snap", "from-left");
      void next.offsetWidth;
      next.classList.remove("sc-snap");
    }
    old.classList.remove("is-active");
    old.classList.add(dir < 0 ? "is-out-right" : "is-out-left");
    next.classList.remove("from-left");
    next.classList.add("is-active");
    chips[cur].classList.remove("is-active"); chips[cur].removeAttribute("aria-current");
    chips[n].classList.add("is-active"); chips[n].setAttribute("aria-current", "true");
    cur = n;
    if (user && live) live.textContent = chips[n].getAttribute("aria-label").replace("Show ", "Showing ") + ", " + (n + 1) + " of " + slides.length;
  }

  // Autoplay: the progress bar animation ends, then the next plan shows.
  root.addEventListener("animationend", function (e) { if (e.animationName === "sc-fill" && !rm.matches) go(cur + 1, 1, false); });

  chips.forEach(function (c, i) { c.addEventListener("click", function () { go(i, i < cur ? -1 : 1, true); }); });
  root.querySelector(".sc-prev").addEventListener("click", function () { go(cur - 1, -1, true); });
  root.querySelector(".sc-next").addEventListener("click", function () { go(cur + 1, 1, true); });
  pauseBtn.addEventListener("click", function () {
    userPaused = !userPaused;
    pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
    pauseBtn.setAttribute("aria-label", userPaused ? "Play The Showcase" : "Pause The Showcase");
    sync();
  });
  root.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { go(cur + 1, 1, true); } else if (e.key === "ArrowLeft") { go(cur - 1, -1, true); }
  });

  // Pause on hover, focus and touch.
  stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hold = true; sync(); } });
  stage.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hold = false; sync(); } });
  root.addEventListener("focusin", function () { hold = true; sync(); });
  root.addEventListener("focusout", function () { hold = false; sync(); });

  // Swipe, and a short pause after any touch.
  var sx = 0, sy = 0, tracking = false;
  stage.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    sx = e.clientX; sy = e.clientY; tracking = true; hold = true; clearTimeout(holdTimer); sync();
  });
  function end(e) {
    if (!tracking) return;
    tracking = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
    holdTimer = setTimeout(function () { hold = false; sync(); }, 3500);
  }
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  // Pause when offscreen or the tab is hidden.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { off = !en[0].isIntersecting; root.classList.toggle("is-offscreen", off); sync(); }, { threshold: 0.12 }).observe(root);
  }
  document.addEventListener("visibilitychange", sync);
  if (rm.addEventListener) rm.addEventListener("change", syncMotion);

  // Spotlight and tilt, only with a mouse and when motion is allowed.
  if (fine.matches && !rm.matches) {
    var raf = 0, px = 0, py = 0;
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = stage.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        stage.style.setProperty("--mx", px + "px"); stage.style.setProperty("--my", py + "px");
        var rx = ((py / r.height) - 0.5) * -10, ry = -14 + ((px / r.width) - 0.5) * 12;
        for (var i = 0; i < tiles.length; i++) { tiles[i].style.setProperty("--rx", (5 + rx).toFixed(2) + "deg"); tiles[i].style.setProperty("--ry", ry.toFixed(2) + "deg"); }
      });
    });
    stage.addEventListener("pointerleave", function () { for (var i = 0; i < tiles.length; i++) { tiles[i].style.removeProperty("--rx"); tiles[i].style.removeProperty("--ry"); } });
  }

  // The See This Plan buttons glide to the plan card and light it briefly.
  root.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a.sc-cta") : null;
    if (!a) return;
    var t = document.getElementById(a.getAttribute("href").slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: rm.matches ? "auto" : "smooth", block: "start" });
    t.classList.add("sc-target");
    setTimeout(function () { t.classList.remove("sc-target"); }, 2400);
  });
  syncMotion(); sync();
})();
