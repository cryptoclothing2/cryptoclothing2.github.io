/* COMMUNITY SOLAR SYSTEM: icons orbit the DALI D like planets around a sun.
   A finger or pointer nearby acts like gravity and slows or stops the icons closest to it. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var svgs = document.querySelectorAll("svg.co-net");
  if (!svgs.length) return;
  var CX = 200, CY = 188, RX = 150, RY = 126;
  var BASE = (Math.PI * 2) / 42; /* one lap about every 42 seconds */

  Array.prototype.forEach.call(svgs, function (svg) {
    var host = svg.closest(".ah-vis") || svg.parentElement;
    var planets = Array.prototype.map.call(svg.querySelectorAll(".co-planet"), function (el, i, all) {
      return { el: el, a: -Math.PI / 2 + (i * Math.PI * 2) / all.length, v: 1, x: 0, y: 0 };
    });
    var spokes = svg.querySelectorAll("line.sp");
    var pointer = null;
    host.classList.add("co-host");

    function toSvg(e) {
      var m = svg.getScreenCTM();
      if (!m) return null;
      var pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(m.inverse());
    }
    function track(e) { pointer = toSvg(e); }
    host.addEventListener("pointermove", track, { passive: true });
    host.addEventListener("pointerdown", track, { passive: true });
    host.addEventListener("pointerleave", function () { pointer = null; });
    host.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") pointer = null; });
    host.addEventListener("pointercancel", function () { pointer = null; });

    function place(p, i) {
      p.x = CX + RX * Math.cos(p.a);
      p.y = CY + RY * Math.sin(p.a);
      p.el.setAttribute("transform", "translate(" + p.x.toFixed(2) + " " + p.y.toFixed(2) + ")");
      var sp = spokes[i];
      if (sp) { sp.setAttribute("x2", p.x.toFixed(2)); sp.setAttribute("y2", p.y.toFixed(2)); }
    }
    planets.forEach(place);
    if (reduce) return;

    var last = performance.now(), visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(host);
    }
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden) {
        planets.forEach(function (p, i) {
          var target = 1;
          if (pointer) {
            var d = Math.hypot(pointer.x - p.x, pointer.y - p.y);
            if (d < 80) {
              var t = Math.max(0, (d - 30) / 50);
              target = t * t * (3 - 2 * t);
            }
          }
          p.want = target;
          p.v += (target - p.v) * Math.min(1, dt * 5);
          p.el.classList.toggle("is-held", p.want < 0.3);
        });
        /* Keep the planets from piling up: a planet slows to match the one ahead of it,
           and the gaps ease back to even spacing once the gravity hold is released. */
        var n = planets.length, ideal = (Math.PI * 2) / n, tau = Math.PI * 2;
        var order = planets.map(function (p, i) { return i; }).sort(function (x, y) { return planets[x].a - planets[y].a; });
        var speeds = [];
        for (var k = 0; k < n; k++) {
          var p = planets[order[k]], q = planets[order[(k + 1) % n]];
          var gap = q.a - p.a; if (gap <= 0) gap += tau;
          var sp = p.v;
          if (gap < ideal * 0.98) sp -= (ideal - gap) * 0.9;
          else if (p.want > 0.6 && gap > ideal * 1.02) sp += Math.min(0.6, (gap - ideal) * 0.6);
          speeds.push(Math.max(0, sp));
        }
        for (var pass = 0; pass < n; pass++) {
          for (var k2 = 0; k2 < n; k2++) {
            var me = planets[order[k2]], ahead = planets[order[(k2 + 1) % n]];
            var g2 = ahead.a - me.a; if (g2 <= 0) g2 += tau;
            if (g2 < ideal * 0.8 && speeds[k2] > speeds[(k2 + 1) % n]) speeds[k2] = speeds[(k2 + 1) % n];
          }
        }
        for (var k3 = 0; k3 < n; k3++) {
          var idx = order[k3];
          planets[idx].a += BASE * speeds[k3] * dt;
          place(planets[idx], idx);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})();
