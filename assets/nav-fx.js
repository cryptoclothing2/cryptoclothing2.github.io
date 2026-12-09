/* DALI nav effects: the mobile menu items "decode" into place when the menu opens.
   Progressive enhancement only. The real label is kept in aria-label and in the DOM,
   so screen readers and search engines are unaffected. Skipped with reduced motion. */
(function () {
  "use strict";
  var menu = document.querySelector("details.menu");
  var panel = menu && menu.querySelector(".menu-panel");
  if (!panel || !window.requestAnimationFrame) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var GLYPHS = "01<>/\\|=+*#%□◇∆Σλπ";
  var items = Array.prototype.map.call(panel.querySelectorAll("ul a, a.btn"), function (a) {
    var nodes = [];
    (function walk(el) {
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) nodes.push({ node: n, text: n.nodeValue });
        else if (n.nodeType === 1 && n.tagName.toLowerCase() !== "svg") walk(n);
      }
    })(a);
    if (!a.hasAttribute("aria-label")) a.setAttribute("aria-label", a.textContent.replace(/\s+/g, " ").trim());
    return nodes;
  });
  var raf = 0;
  function restore() {
    items.forEach(function (nodes) { nodes.forEach(function (t) { if (t.node.nodeValue !== t.text) t.node.nodeValue = t.text; }); });
  }
  function glyph() { return GLYPHS.charAt((Math.random() * GLYPHS.length) | 0); }
  function run() {
    cancelAnimationFrame(raf);
    if (reduce && reduce.matches) { restore(); return; }
    var start = performance.now(), total = 400, step = 24;
    function frame(now) {
      var t = now - start;
      items.forEach(function (nodes, i) {
        var from = i * step, to = from + 170;
        nodes.forEach(function (tn) {
          var src = tn.text, out = "";
          for (var k = 0; k < src.length; k++) {
            var ch = src.charAt(k);
            if (/\s/.test(ch)) { out += ch; continue; }
            var reveal = from + ((k + 1) / src.length) * (to - from);
            out += t >= reveal ? ch : (t < from - 60 ? "·" : glyph());
          }
          if (tn.node.nodeValue !== out) tn.node.nodeValue = out;
        });
      });
      if (t < total) raf = requestAnimationFrame(frame); else restore();
    }
    raf = requestAnimationFrame(frame);
  }
  menu.addEventListener("toggle", function () {
    if (menu.open) run(); else { cancelAnimationFrame(raf); restore(); }
  });
})();
