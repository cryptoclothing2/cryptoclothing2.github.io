/* Pricing card interactions (owner request, 31 December 2026). Light JS only. Respects prefers-reduced-motion. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cards = [].slice.call(document.querySelectorAll("#dali-one-price-summary > li.dali-fx-card"));
  if (!cards.length) return;
  document.documentElement.classList.add("dali-fx-ready");
  cards.forEach(function (card) {
    var border = document.createElement("span");
    border.className = "dcl-jewel-border";
    border.setAttribute("aria-hidden", "true");
    card.appendChild(border);
    [].slice.call(card.querySelectorAll(".d1p-list li")).forEach(function (row, i) {
      row.style.setProperty("--i", String(i));
      if (!row.hasAttribute("tabindex")) row.setAttribute("tabindex", "0");
    });
  });
  var tapTimer = 0;
  document.addEventListener("pointerdown", function (e) {
    var row = e.target.closest && e.target.closest("#dali-one-price-summary .d1p-list li");
    if (row) {
      row.classList.add("is-tapped");
      clearTimeout(tapTimer);
      tapTimer = setTimeout(function () { row.classList.remove("is-tapped"); }, 900);
    }
    var btn = e.target.closest && e.target.closest("#dali-one-pricing .d1p-choose, #dali-one-pricing .d2p-learn");
    if (btn && !reduce) {
      btn.classList.remove("dali-cta-bounce");
      void btn.offsetWidth;
      btn.classList.add("dali-cta-tapped", "dali-cta-bounce");
      setTimeout(function () { btn.classList.remove("dali-cta-tapped", "dali-cta-bounce"); }, 700);
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var ripple = document.createElement("span");
      ripple.className = "dali-ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = e.clientX - rect.left - size / 2 + "px";
      ripple.style.top = e.clientY - rect.top - size / 2 + "px";
      btn.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 650);
    }
  }, { passive: true });
  if (reduce || !fine) return;
  var frame = 0;
  document.addEventListener("pointermove", function (e) {
    var card = e.target.closest && e.target.closest("#dali-one-price-summary > li.dali-fx-card");
    var btn = e.target.closest && e.target.closest("#dali-one-pricing .d1p-choose, #dali-one-pricing .d2p-learn");
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      if (card) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(1000px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg)";
      }
      if (btn) {
        var b = btn.getBoundingClientRect();
        var mx = (e.clientX - b.left - b.width / 2) * 0.12;
        var my = (e.clientY - b.top - b.height / 2) * 0.18;
        btn.style.transform = "translate(" + mx.toFixed(1) + "px," + (my - 2).toFixed(1) + "px) scale(1.03)";
      }
    });
  }, { passive: true });
  document.addEventListener("pointerout", function (e) {
    var card = e.target.closest && e.target.closest("#dali-one-price-summary > li.dali-fx-card");
    if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    var btn = e.target.closest && e.target.closest("#dali-one-pricing .d1p-choose, #dali-one-pricing .d2p-learn");
    if (btn && !btn.contains(e.relatedTarget)) btn.style.transform = "";
  }, { passive: true });
})();
