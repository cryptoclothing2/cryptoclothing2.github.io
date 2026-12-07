/* Pause the coin universe when it is off screen, and describe a coin when it is chosen. */
(function () {
  var DEFAULT = "Coin symbols are original DALI illustrations. No prices or rates are shown. Crypto payments are not available yet.";
  var INFO = {
    BTC: { name: "Bitcoin", status: "An illustrative symbol. Crypto payments are not available yet." },
    ETH: { name: "Ethereum", status: "An illustrative symbol. Crypto payments are not available yet." },
    SOL: { name: "Solana", status: "An illustrative symbol. Crypto payments are not available yet." },
    GBP: { name: "British Pound", status: "An illustrative symbol. No prices or rates are shown." },
    EUR: { name: "Euro", status: "An illustrative symbol. No prices or rates are shown." },
    USD: { name: "US Dollar", status: "An illustrative symbol. No prices or rates are shown." }
  };

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  ready(function () {
    var stage = document.querySelector("[data-universe-stage]");
    if (!stage) return;
    var wrap = stage.closest(".dali-universe-wrap");
    var infoBox = wrap && wrap.querySelector("[data-testid=coin-info]");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var pinned = null;

    function setPaused(on) {
      stage.classList.toggle("is-paused", on || reduced);
    }
    if (reduced) setPaused(true);
    if (typeof navigator !== "undefined" && (navigator.hardwareConcurrency || 8) <= 4) stage.classList.add("is-lite");

    /* The site CSP does not allow style-src-attr, so HTML style="--r:..." never
       reaches the CSSOM. Re-apply those declarations in script, which does work. */
    function applyDeclaredStyles(root) {
      root.querySelectorAll("[style]").forEach(function (el) {
        var raw = el.getAttribute("style");
        if (raw && !el.style.cssText) el.style.cssText = raw;
      });
    }
    applyDeclaredStyles(stage);

    function size() {
      var parent = stage.parentElement;
      var w = stage.clientWidth || (parent && parent.clientWidth) || 900;
      var h = Math.max(340, Math.min(520, Math.round(w * 0.85)));
      stage.style.height = h + "px";
      var unit = Math.min(w, h * 2.4);
      stage.style.setProperty("--u", unit + "px");
      stage.style.setProperty("--tilt", w < 640 ? "58deg" : "68deg");
      var symbol = Math.round(Math.min(h * 0.36, unit * 0.3));
      stage.style.setProperty("--symbol", symbol + "px");
      var img = stage.querySelector(".dali-centre img");
      if (img) { img.width = Math.round(symbol * 1.5); img.height = symbol; }
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    window.addEventListener("resize", size);

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { setPaused(!e.isIntersecting); });
      }, { threshold: 0.05 });
      io.observe(stage);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") setPaused(true);
      else if (!reduced) setPaused(false);
    });

    function show(code) {
      var rec = INFO[code];
      if (!infoBox) return;
      infoBox.innerHTML = rec ? "<strong>" + rec.name + "</strong> " + rec.status : DEFAULT;
    }
    function clear() {
      if (!pinned && infoBox) infoBox.textContent = DEFAULT;
      wrap.querySelectorAll(".dali-orbit.is-active").forEach(function (n) { n.classList.remove("is-active"); });
    }
    wrap.addEventListener("mouseleave", function () { if (!pinned) { pinned = null; clear(); } });
    wrap.querySelectorAll(".dali-coin-button").forEach(function (btn) {
      var code = btn.getAttribute("data-coin-code");
      var orbit = btn.closest(".dali-orbit");
      btn.addEventListener("mouseenter", function () { if (!pinned) { show(code); } });
      btn.addEventListener("focus", function () { show(code); });
      btn.addEventListener("click", function () {
        if (pinned === code) { pinned = null; orbit.classList.remove("is-active"); clear(); infoBox.textContent = DEFAULT; }
        else {
          pinned = code;
          wrap.querySelectorAll(".dali-orbit.is-active").forEach(function (n) { n.classList.remove("is-active"); });
          orbit.classList.add("is-active");
          show(code);
        }
      });
    });
  });
})();

/* Pause the Solana network scene (blockchain section) while it is off screen. */
(function () {
  function init() {
    var scene = document.querySelector("[data-chain-scene]");
    if (!scene) return;
    var svg = scene.querySelector("svg");
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entries) {
      var off = !entries[0].isIntersecting;
      scene.classList.toggle("is-paused", off);
      if (svg && svg.pauseAnimations) { if (off) svg.pauseAnimations(); else svg.unpauseAnimations(); }
    }, { threshold: 0.05 }).observe(scene);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
