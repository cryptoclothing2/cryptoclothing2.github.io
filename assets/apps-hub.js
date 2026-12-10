/* Pause app animations while they are off screen. Content stays complete without this script. */
(function () {
  var els = document.querySelectorAll(".ah-vis");
  if (!els.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) { e.target.classList.toggle("ah-paused", !e.isIntersecting); });
  }, { rootMargin: "80px" });
  els.forEach(function (el) { io.observe(el); });
})();
