/* Pauses the ecosystem orb effects while the orb is off screen, to keep scrolling smooth. */
(function () {
  var cores = document.querySelectorAll(".eco-core");
  if (!cores.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle("eco-fx-paused", !e.isIntersecting); });
  }, { rootMargin: "80px 0px" });
  cores.forEach(function (c) { io.observe(c); });
})();
