/* DALI AI Systems website. Progressive enhancement only: every link and
   section works without JavaScript. No network requests, storage or tracking. */
(function () {
  "use strict";

  /* Old homepage anchors (for example /#install) now live on product pages. */
  var legacy = document.getElementById("legacy-anchors");
  if (legacy && location.hash) {
    try {
      var map = JSON.parse(legacy.textContent);
      var key = decodeURIComponent(location.hash.slice(1));
      if (map[key]) location.replace(map[key]);
    } catch (e) { /* ignore */ }
  }

  /* Close the mobile menu after choosing a link or pressing Escape. */
  var menu = document.querySelector(".menu");
  if (menu) {
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.removeAttribute("open"); });
    document.addEventListener("pointerdown", function (e) { if (menu.open && !menu.contains(e.target)) menu.removeAttribute("open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.open) { menu.removeAttribute("open"); menu.querySelector("summary").focus(); } });
  }

  /* Ecosystem map: hovering or focusing a module shows where it stands. */
  document.querySelectorAll(".eco").forEach(function (eco) {
    var live = eco.querySelector("#eco-live");
    function show(slug) {
      eco.querySelectorAll("[data-eco-detail]").forEach(function (d) {
        var on = d.getAttribute("data-eco-detail") === (slug || "default");
        d.hidden = !on;
      });
      eco.querySelectorAll("[data-eco]").forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-eco") === slug); });
      eco.querySelectorAll(".eco-line").forEach(function (l) { l.classList.toggle("is-active", !!slug && l.classList.contains("eco-line-" + slug)); });
      if (live && slug) {
        var d = eco.querySelector('[data-eco-detail="' + slug + '"] .eco-detail-name');
        if (d) live.textContent = d.textContent;
      }
    }
    eco.querySelectorAll("[data-eco]").forEach(function (a) {
      var slug = a.getAttribute("data-eco");
      a.addEventListener("mouseenter", function () { show(slug); });
      a.addEventListener("focus", function () { show(slug); });
    });
  });

  /* DALI Pay on-page simulation: two taps, never moves money. */
  var panel = document.getElementById("journey-panel");
  var review = document.getElementById("journey-review");
  var auth = document.getElementById("journey-auth");
  var confirm = document.getElementById("journey-confirm");
  if (panel && review && auth && confirm) {
    confirm.hidden = true;
    auth.hidden = true;
    review.addEventListener("click", function () { auth.hidden = false; review.hidden = true; auth.focus(); });
    auth.addEventListener("click", function () { confirm.hidden = false; auth.hidden = true; confirm.focus(); });
  }

  /* Install section: highlight the steps for this visitor's device. */
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var device = ios ? "ios" : /Android/.test(ua) ? "android" : "desktop";
  var step = document.querySelector('.install-step[data-device="' + device + '"]');
  if (step) {
    step.classList.add("is-yours");
    var tag = document.createElement("p");
    tag.className = "install-yours";
    tag.textContent = "Your Device";
    step.insertBefore(tag, step.firstChild);
  }

  /* Scroll reveals: content stays visible without JavaScript or with reduced motion. */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".dds-reveal");
  if (reveals.length && "IntersectionObserver" in window && !reduce) {
    document.documentElement.classList.add("dds-reveal-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }
  /* iPhone: lets buttons show their pressed state on touch (no animation loop). */
  document.addEventListener("touchstart", function () {}, { passive: true });
})();
