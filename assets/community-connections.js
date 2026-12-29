
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var colours = ["#3155f5", "#009bb5", "#8b3dff", "#db2777", "#d97706", "#059669"];
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function make(name, attrs) {
    var el = document.createElementNS(NS, name);
    for (var key in attrs) el.setAttribute(key, attrs[key]);
    return el;
  }
  function f(n) { return n.toFixed(2); }
  function pt(p) { return f(p.x) + " " + f(p.y); }

  Array.prototype.forEach.call(document.querySelectorAll(".ch-stage"), function (stage, stageIndex) {
    var svg = stage.querySelector(".ch-paths");
    var core = stage.querySelector(".ch-core");
    var pending = 0;
    if (!svg || !core) return;

    function draw() {
      pending = 0;
      var sr = svg.getBoundingClientRect();
      if (!sr.width || !sr.height) return;
      var cr = core.getBoundingClientRect();
      var c = { x: cr.left - sr.left + cr.width / 2, y: cr.top - sr.top + cr.height / 2 };
      var defs = make("defs", {});
      var fragment = document.createDocumentFragment();
      fragment.appendChild(defs);

      for (var i = 0; i < 6; i++) {
        var node = stage.querySelector(".ch-n" + (i + 1));
        if (!node) continue;
        var nr = node.getBoundingClientRect();
        var l = { x: nr.left - sr.left + nr.width / 2, y: nr.top - sr.top + nr.height / 2 };
        var hw = nr.width / 2, hh = nr.height / 2;
        var side = (i === 0 || i === 2) ? -1 : 1;
        var vertical = (i === 0 || i === 1 || i === 4) ? -1 : 1;
        var end, start, p1, p2;

        if (i < 4) {
          end = { x: l.x - side * hw * .28, y: l.y - vertical * hh };
          start = { x: c.x + side * .948 * cr.width / 2, y: c.y + vertical * .318 * cr.height / 2 };
          var distance = Math.hypot(end.x - start.x, end.y - start.y);
          p1 = { x: start.x + side * Math.max(22, Math.abs(end.x - start.x) * .9), y: start.y + vertical * distance * .16 };
          p2 = { x: end.x, y: end.y - vertical * Math.max(14, Math.abs(end.y - start.y) * .65) };
        } else {
          end = { x: l.x, y: l.y - vertical * hh };
          start = { x: c.x, y: c.y + vertical * cr.height / 2 };
          p1 = { x: start.x + (i === 4 ? -12 : 12), y: start.y + (end.y - start.y) * .35 };
          p2 = { x: end.x, y: end.y - (end.y - start.y) * .35 };
        }

        var d = "M" + pt(start) + " C " + pt(p1) + ", " + pt(p2) + ", " + pt(end);
        var id = "ch-spectrum-" + stageIndex + "-" + i;
        var grad = make("linearGradient", {
          id: id, gradientUnits: "userSpaceOnUse",
          x1: f(start.x), y1: f(start.y), x2: f(end.x), y2: f(end.y)
        });
        grad.appendChild(make("stop", { offset: "0", "stop-color": colours[(i + 1) % 6] }));
        grad.appendChild(make("stop", { offset: "1", "stop-color": colours[i] }));
        defs.appendChild(grad);
        var stroke = "url(#" + id + ")";
        var group = make("g", { "data-ch-target": "ch-n" + (i + 1) });
        group.appendChild(make("path", { "class": "ch-halo", d: d, stroke: stroke }));
        var curve = make("path", { "class": "ch-curve", d: d, stroke: stroke });
        curve.style.stroke = stroke;
        group.appendChild(curve);
        fragment.appendChild(group);

        var t = .58, u = 1 - t;
        var mid = {
          x: u*u*u*start.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*end.x,
          y: u*u*u*start.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*end.y
        };
        group.appendChild(make("circle", { "class": "ch-spark", cx: f(mid.x), cy: f(mid.y), r: "2.8", stroke: colours[i] }));
        group.appendChild(make("circle", { cx: f(start.x), cy: f(start.y), r: "3", fill: colours[i] }));
        group.appendChild(make("circle", { "class": "ch-joint", cx: f(end.x), cy: f(end.y), r: "4", fill: colours[i] }));
        if (!reduced) {
          var traveller = make("circle", { "class": "ch-traveller", r: "2.6", fill: colours[i], stroke: "#fff", "stroke-width": ".8" });
          traveller.appendChild(make("animateMotion", {
            path: d, dur: (3.2 + i * .35).toFixed(2) + "s", begin: (-i * .45).toFixed(2) + "s", repeatCount: "indefinite"
          }));
          group.appendChild(traveller);
        }
      }
      svg.setAttribute("viewBox", "0 0 " + f(sr.width) + " " + f(sr.height));
      svg.setAttribute("preserveAspectRatio", "none");
      svg.replaceChildren(fragment);
    }
    function schedule() {
      if (!pending) pending = window.requestAnimationFrame(draw);
    }
    draw();
    if (window.ResizeObserver) {
      var observer = new ResizeObserver(schedule);
      observer.observe(stage);
      observer.observe(core);
      Array.prototype.forEach.call(stage.querySelectorAll(".ch-node"), function (n) { observer.observe(n); });
    }
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    var logo = core.querySelector("img");
    if (logo) logo.addEventListener("load", schedule);
  });
})();
