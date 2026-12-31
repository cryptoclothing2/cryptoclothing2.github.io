/* DALI Generations roadmap: reveal cards as they scroll into view. Preview, 31 Dec 2026. */
(function () {
  var sec = document.querySelector(".dg-section");
  if (!sec) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = sec.querySelectorAll(".dg-reveal");
  if (reduce || !("IntersectionObserver" in window)) return;
  sec.classList.add("dg-js");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
  // Safety: anything still hidden after 4 seconds is shown.
  setTimeout(function () { items.forEach(function (el) { el.classList.add("is-in"); }); }, 4000);
})();
