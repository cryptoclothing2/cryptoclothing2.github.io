/* DALI Super AI showcase helper (preview, 20 Dec 2026). Self-contained and scoped to #dali-super-ai-showcase.
   1. Pauses the showcase animations while the section is off screen.
   2. Desktop pointer only: tracks the cursor so a specular glow follows it across the panel and pricing cards. */
(function () {
  var sec = document.getElementById("dali-super-ai-showcase");
  if (!sec) return;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { sec.classList.toggle("dsa-paused", !e.isIntersecting); });
    }, { rootMargin: "120px 0px" }).observe(sec);
  }
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!fine || !fine.matches) return;
  var targets = [sec.querySelector(".dsa-panel")].concat([].slice.call(sec.querySelectorAll(".dsa-plan")));
  var pending = null;
  sec.addEventListener("pointermove", function (ev) {
    if (pending) return;
    var x = ev.clientX, y = ev.clientY;
    pending = requestAnimationFrame(function () {
      pending = null;
      targets.forEach(function (t) {
        if (!t) return;
        var r = t.getBoundingClientRect();
        t.style.setProperty("--mx", (x - r.left).toFixed(1) + "px");
        t.style.setProperty("--my", (y - r.top).toFixed(1) + "px");
        var near = x >= r.left - 40 && x <= r.right + 40 && y >= r.top - 40 && y <= r.bottom + 40;
        t.classList.toggle("dsa-hot", near);
      });
    });
  }, { passive: true });
  sec.addEventListener("pointerleave", function () { targets.forEach(function (t) { if (t) t.classList.remove("dsa-hot"); }); });
})();
