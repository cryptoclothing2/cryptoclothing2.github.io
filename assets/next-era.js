/* DALI Next Era (preview, 29 Dec 2026).
   1. Centrepiece: six streams of coloured light flow inward along smooth spiral paths and merge
      into one luminous core around the official DALI D. Each stream meets the core ring at a
      tangent, so nothing kinks or hooks past it. Canvas 2D, no libraries.
   2. Capability tabs.
   Progressive enhancement only. Honours reduced motion, pauses off screen and when the tab is hidden,
   and draws fewer particles on phones and low power devices. */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var FALLBACK = [[-160, "#10B981"], [-100, "#1F4BFF"], [-40, "#22B8E6"], [20, "#E08A2B"], [80, "#7C5CFF"], [140, "#FF4FA3"]];

  function centrepiece(stage) {
    var canvas = stage.querySelector("canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var core = stage.querySelector(".ne-core");
    var nodes = Array.prototype.slice.call(stage.querySelectorAll(".ne-stream"));
    var streams = [];
    var W = 0, H = 0, dpr = 1, raf = 0, running = false, t0 = performance.now();
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    var small = Math.min(window.innerWidth, window.screen ? window.screen.width : window.innerWidth) < 760;
    var lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
    var lite = small || lowPower;
    var SWIRL = 1.2; // radians of rotation between the outer start and the core

    if (nodes.length) {
      nodes.forEach(function (n, i) {
        streams.push({
          angle: (parseFloat(n.getAttribute("data-angle")) || 0) * Math.PI / 180,
          colour: (n.getAttribute("data-colour") || "#1F4BFF").trim(),
          phase: i / nodes.length
        });
      });
    } else {
      FALLBACK.forEach(function (f, i) { streams.push({ angle: f[0] * Math.PI / 180, colour: f[1], phase: i / FALLBACK.length }); });
    }

    function layout() {
      var r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Radius of the luminous ring around the core, in CSS pixels.
    function ringRadius() {
      var R = Math.min(W, H);
      if (core) {
        var c = core.getBoundingClientRect();
        if (c.width) return c.width * 0.5 * 1.09;
      }
      return R * 0.165;
    }

    // Logarithmic spiral: u from 0 (outer edge) to 1 (on the ring).
    // The angular speed is chosen so the path arrives tangent to the ring.
    function geom(time) {
      var R = Math.min(W, H);
      var ring = ringRadius();
      var outer = R * 0.5;
      var k = Math.log(outer / ring);
      var drift = 0.05 * Math.sin(time * 0.00035);
      return { ring: ring, outer: outer, k: k, b: (SWIRL + drift) / k, cx: W / 2 + pointer.x * 0.4, cy: H / 2 + pointer.y * 0.4 };
    }

    function point(s, u, g) {
      var r = g.outer * Math.pow(g.ring / g.outer, u);
      var th = s.angle + g.b * Math.log(g.outer / r);
      return [g.cx + Math.cos(th) * r, g.cy + Math.sin(th) * r];
    }

    function rgba(hex, a) {
      var h = hex.replace("#", "");
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
    }

    function trace(s, g, steps, from, to) {
      ctx.beginPath();
      for (var i = 0; i <= steps; i++) {
        var u = from + (to - from) * (i / steps);
        var p = point(s, u, g);
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
    }

    function draw(time) {
      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2;
      var R = Math.min(W, H);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      var g = geom(time);

      // soft field behind everything
      var bg = ctx.createRadialGradient(cx, cy, R * 0.05, cx, cy, R * 0.5);
      bg.addColorStop(0, "rgba(124, 92, 255, 0.16)");
      bg.addColorStop(0.55, "rgba(34, 211, 238, 0.07)");
      bg.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // faint guide orbits
      ctx.lineWidth = 1;
      for (var k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.33 + k * 0.12), 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(20, 36, 92, " + (0.06 - k * 0.02) + ")";
        ctx.stroke();
      }

      var steps = lite ? 40 : 64;
      ctx.lineCap = "round";
      streams.forEach(function (s) {
        // luminous body: wide soft glow, mid glow, fine bright core line
        var passes = [[lite ? 10 : 14, 0.10], [lite ? 5 : 6, 0.22], [1.8, 0.9]];
        for (var pass = 0; pass < passes.length; pass++) {
          // fade the stream in from the outer edge
          var p0 = point(s, 0, g), p1 = point(s, 1, g);
          var grad = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
          grad.addColorStop(0, rgba(s.colour, 0));
          grad.addColorStop(0.35, rgba(s.colour, passes[pass][1] * 0.8));
          grad.addColorStop(1, rgba(s.colour, passes[pass][1]));
          trace(s, g, steps, 0, 1);
          ctx.strokeStyle = grad;
          ctx.lineWidth = passes[pass][0];
          ctx.stroke();
        }
        // particles travelling inward, fading as they join the core
        var count = lite ? 2 : 4;
        for (var j = 0; j < count; j++) {
          var u = ((time * 0.00009) + s.phase + j / count) % 1;
          var q = point(s, u, g);
          var fade = Math.min(1, u * 4) * (1 - Math.max(0, u - 0.9) * 6);
          var size = (lite ? 2.1 : 2.5) * (1 - u * 0.3);
          ctx.beginPath();
          ctx.arc(q[0], q[1], size * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = rgba(s.colour, 0.16 * fade);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(q[0], q[1], size, 0, Math.PI * 2);
          ctx.fillStyle = rgba(s.colour, 0.95 * fade);
          ctx.fill();
        }
      });

      // one luminous core: coloured light gathering on the ring
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      streams.forEach(function (s) {
        var e = point(s, 1, g);
        var halo = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], g.ring * 0.55);
        halo.addColorStop(0, rgba(s.colour, 0.28));
        halo.addColorStop(1, rgba(s.colour, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(e[0], e[1], g.ring * 0.55, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    function frame(now) {
      if (!running) return;
      draw(now - t0);
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || (reduce && reduce.matches)) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    }

    layout();
    draw(reduce && reduce.matches ? 4000 : 1200);

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { layout(); if (!running) draw(reduce && reduce.matches ? 4000 : 1200); }).observe(stage);
    } else {
      window.addEventListener("resize", function () { layout(); draw(1200); });
    }

    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !document.hidden) start(); else stop();
      }, { rootMargin: "80px" }).observe(stage);
    } else {
      start();
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (visible) start();
    });
    if (reduce && reduce.addEventListener) {
      reduce.addEventListener("change", function () { if (reduce.matches) { stop(); draw(4000); } else start(); });
    }
    if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 18;
        pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 18;
      });
      stage.addEventListener("pointerleave", function () { pointer.tx = 0; pointer.ty = 0; });
    }
    stage.classList.add("ne-stage-ready");
  }

  function tabs(root) {
    var list = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      list.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      if (tab.scrollIntoView) tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    list.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = list[(i + 1) % list.length];
        if (e.key === "ArrowLeft") n = list[(i - 1 + list.length) % list.length];
        if (e.key === "Home") n = list[0];
        if (e.key === "End") n = list[list.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  function menus() {
    var all = Array.prototype.slice.call(document.querySelectorAll("details.ne-menu"));
    all.forEach(function (d) {
      d.addEventListener("toggle", function () {
        var s = d.querySelector("summary");
        if (s) s.setAttribute("aria-label", d.open ? "Close menu" : "Open menu");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      all.forEach(function (d) { if (d.open) { d.open = false; var s = d.querySelector("summary"); if (s) s.focus(); } });
    });
    document.addEventListener("click", function (e) {
      all.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".ne-stage[data-centrepiece]"), centrepiece);
  Array.prototype.forEach.call(document.querySelectorAll("[data-ne-tabs]"), tabs);
  menus();
})();

/* Living artwork and labels, 29 Dec 2026. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  function reduced() { return !!(reduce && reduce.matches); }

  function imageBox(host, media, fit) {
    var cw = host.clientWidth, ch = host.clientHeight;
    var iw = media.videoWidth || media.naturalWidth || 4;
    var ih = media.videoHeight || media.naturalHeight || 3;
    if (fit === "hero") {
      var left = -0.04 * cw, top = -0.04 * ch, width = 1.08 * cw, height = 1.08 * ch;
      return { left: left, top: top, width: width, height: height };
    }
    var scale = Math.max(cw / iw, ch / ih);
    var dw = iw * scale, dh = ih * scale;
    return { left: (cw - dw) / 2, top: (ch - dh) / 2, width: dw, height: dh };
  }

  function placeLayer(layer, box) {
    layer.style.left = box.left + "px";
    layer.style.top = box.top + "px";
    layer.style.width = box.width + "px";
    layer.style.height = box.height + "px";
  }

  function edgePoint(rect, cx, cy, tx, ty) {
    var dx = tx - cx, dy = ty - cy;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return { x: cx, y: cy };
    var hw = rect.width / 2, hh = rect.height / 2;
    var sx = Math.abs(dx) < 0.01 ? Infinity : hw / Math.abs(dx);
    var sy = Math.abs(dy) < 0.01 ? Infinity : hh / Math.abs(dy);
    var s = Math.min(sx, sy);
    return { x: cx + dx * s, y: cy + dy * s };
  }

  function clampLabel(host, lab) {
    var pad = 6;
    var hr = host.getBoundingClientRect();
    var br = lab.getBoundingClientRect();
    var dx = 0, dy = 0;
    if (br.left < hr.left + pad) dx = (hr.left + pad) - br.left;
    if (br.right + dx > hr.right - pad) dx += (hr.right - pad) - (br.right + dx);
    if (br.top < hr.top + pad) dy = (hr.top + pad) - br.top;
    if (br.bottom + dy > hr.bottom - pad) dy += (hr.bottom - pad) - (br.bottom + dy);
    if (dx) lab.style.left = (parseFloat(lab.style.left) + dx) + "px";
    if (dy) lab.style.top = (parseFloat(lab.style.top) + dy) + "px";
  }

  function drawLeaders(host) {
    var layer = host.querySelector(".ne-labs");
    if (!layer) return;
    var svg = layer.querySelector(".ne-labs-svg");
    var media = host.querySelector(".ne-art-video") || host.querySelector("img");
    var fit = host.getAttribute("data-living") === "hero" ? "hero" : "cover";
    var box = imageBox(host, media, fit);
    placeLayer(layer, box);
    var labs = Array.prototype.slice.call(layer.querySelectorAll(".ne-lab"));
    var w = box.width, h = box.height;
    var scene = host.getAttribute("data-living") || "hero";
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    var parts = [];
    var lr = layer.getBoundingClientRect();
    labs.forEach(function (lab, i) {
      var lx = parseFloat(lab.getAttribute("data-lx")) / 100 * w;
      var ly = parseFloat(lab.getAttribute("data-ly")) / 100 * h;
      lab.style.left = lx + "px";
      lab.style.top = ly + "px";
      clampLabel(host, lab);
      var ax = parseFloat(lab.getAttribute("data-ax")) / 100 * w;
      var ay = parseFloat(lab.getAttribute("data-ay")) / 100 * h;
      var br = lab.getBoundingClientRect();
      var cx = br.left - lr.left + br.width / 2;
      var cy = br.top - lr.top + br.height / 2;
      var edge = edgePoint({ width: br.width, height: br.height }, cx, cy, ax, ay);
      var on = lab.classList.contains("is-on");
      var stroke = lab.getAttribute("data-ink") || "#3D348F";
      var dx = ax - edge.x, dy = ay - edge.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var bend = (scene === "one" ? 0.16 : scene === "hero" ? 0.1 : 0.07) * len;
      var side = i % 2 === 0 ? 1 : -1;
      var mx = (edge.x + ax) / 2 + (-dy / len) * bend * side;
      var my = (edge.y + ay) / 2 + (dx / len) * bend * side;
      var d = "M" + edge.x.toFixed(1) + " " + edge.y.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + ax.toFixed(1) + " " + ay.toFixed(1);
      if (scene === "two") {
        parts.push('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (on ? "5.2" : "3.6") + '" stroke-linecap="round" opacity="0.28"/>');
        parts.push('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (on ? "1.5" : "1.15") + '" stroke-linecap="round"/>');
        parts.push('<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="' + (on ? "3.4" : "2.4") + '" fill="' + stroke + '" opacity="0.95"/>');
        parts.push('<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="' + (on ? "7.2" : "5.4") + '" fill="' + stroke + '" opacity="0.22"/>');
      } else if (scene === "three") {
        parts.push('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (on ? "1.35" : "0.95") + '" stroke-linecap="round" opacity="0.92"/>');
        var s = on ? 3.4 : 2.6;
        parts.push('<path d="M' + ax.toFixed(1) + ' ' + (ay - s).toFixed(1) + ' L' + (ax + s).toFixed(1) + ' ' + ay.toFixed(1) + ' L' + ax.toFixed(1) + ' ' + (ay + s).toFixed(1) + ' L' + (ax - s).toFixed(1) + ' ' + ay.toFixed(1) + ' Z" fill="' + stroke + '" opacity="0.95"/>');
      } else if (scene === "one") {
        parts.push('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (on ? "2.6" : "1.9") + '" stroke-linecap="round" opacity="0.88"/>');
        parts.push('<ellipse cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" rx="' + (on ? "4.2" : "3.2") + '" ry="' + (on ? "2.4" : "1.8") + '" fill="' + stroke + '" opacity="0.9"/>');
      } else {
        parts.push('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (on ? "1.5" : "1.05") + '" stroke-linecap="round" opacity="0.82"/>');
        parts.push('<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="' + (on ? "2.6" : "1.9") + '" fill="' + stroke + '" opacity="0.88"/>');
      }
    });
    svg.innerHTML = parts.join("");
  }

  function bindLabels(host) {
    var labs = host.querySelectorAll(".ne-lab");
    Array.prototype.forEach.call(labs, function (lab) {
      lab.addEventListener("click", function (e) {
        e.stopPropagation();
        var on = !lab.classList.contains("is-on");
        Array.prototype.forEach.call(labs, function (other) {
          other.classList.remove("is-on");
          other.setAttribute("aria-pressed", "false");
        });
        if (on) {
          lab.classList.add("is-on");
          lab.setAttribute("aria-pressed", "true");
        }
        drawLeaders(host);
      });
    });
  }

  function setupVideo(host) {
    var video = host.querySelector("video.ne-art-video");
    if (!video) return;
    var loaded = false;
    function load() {
      if (loaded || reduced()) return;
      var src = video.getAttribute("data-src");
      if (!src) return;
      video.src = src;
      video.muted = true;
      video.playsInline = true;
      loaded = true;
    }
    function play() {
      if (reduced()) { video.pause(); host.classList.remove("is-playing"); return; }
      load();
      var p = video.play();
      if (p && p.then) p.then(function () { host.classList.add("is-playing"); }).catch(function () {});
      else host.classList.add("is-playing");
    }
    function pause() { video.pause(); }
    var visible = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !document.hidden) play(); else pause();
      }, { rootMargin: "120px" }).observe(host);
    } else play();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause(); else if (visible) play();
    });
    if (reduce && reduce.addEventListener) reduce.addEventListener("change", function () {
      if (reduced()) { pause(); host.classList.remove("is-playing"); }
      else if (visible) play();
    });
    host.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest(".ne-lab")) return;
      host.classList.add("is-touched");
      window.setTimeout(function () { host.classList.remove("is-touched"); }, 700);
    });
  }

  function setupHero(stage) {
    var img = stage.querySelector(".ne-stage-art-img");
    if (!img) return;
    var canvas = document.createElement("canvas");
    canvas.className = "ne-stage-live";
    canvas.setAttribute("aria-hidden", "true");
    stage.insertBefore(canvas, img.nextSibling);
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    var vs = "attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}";
    var fs = "precision mediump float;varying vec2 v;uniform sampler2D u;uniform float t;uniform vec2 ptr;uniform float hover;" +
      "void main(){vec2 uv=vec2(v.x,1.0-v.y);vec2 c=uv-0.5;float r=length(c);float ang=atan(c.y,c.x);" +
      "float mask=smoothstep(0.08,0.20,r)*(1.0-smoothstep(0.58,0.90,r));" +
      "float swirl=sin(r*16.0-t*0.65)*0.045*mask;float wave=sin(ang*3.0+t*0.8)*0.014*mask;" +
      "float cs=cos(swirl);float sn=sin(swirl);vec2 rc=vec2(c.x*cs-c.y*sn,c.x*sn+c.y*cs);" +
      "vec2 dir=r>0.001?c/r:vec2(0.0);rc+=dir*wave;" +
      "vec2 d=uv-ptr;float pr=length(d);rc+=normalize(d+0.0001)*sin(pr*36.0-t*3.2)*0.010*hover*exp(-pr*5.0);" +
      "gl_FragColor=texture2D(u,rc+0.5);}";
    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var tex = gl.createTexture();
    var uT = gl.getUniformLocation(prog, "t");
    var uP = gl.getUniformLocation(prog, "ptr");
    var uH = gl.getUniformLocation(prog, "hover");
    var ready = false, raf = 0, running = false, visible = false;
    var ptr = { x: 0.5, y: 0.5 }, hover = 0, targetHover = 0;
    var t0 = performance.now();

    function upload() {
      if (!img.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      ready = true;
      stage.classList.add("is-living");
    }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function frame(now) {
      if (!running) return;
      resize();
      hover += (targetHover - hover) * 0.08;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (ready) {
        gl.uniform1f(uT, (now - t0) / 1000);
        gl.uniform2f(uP, ptr.x, ptr.y);
        gl.uniform1f(uH, hover);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (reduced() || running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }
    if (img.complete) upload(); else img.addEventListener("load", upload);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !document.hidden) start(); else stop();
      }, { rootMargin: "80px" }).observe(stage);
    } else { visible = true; start(); }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (visible) start();
    });
    if (reduce && reduce.addEventListener) reduce.addEventListener("change", function () {
      if (reduced()) { stop(); stage.classList.remove("is-living"); }
      else { stage.classList.add("is-living"); if (visible) start(); }
    });
    stage.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / r.width;
      ptr.y = (e.clientY - r.top) / r.height;
      targetHover = 1;
    });
    stage.addEventListener("pointerleave", function () { targetHover = 0; });
    stage.addEventListener("pointerdown", function (e) {
      var r = canvas.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / r.width;
      ptr.y = (e.clientY - r.top) / r.height;
      targetHover = 1;
      window.setTimeout(function () { targetHover = 0; }, 900);
    });
  }

  function refreshAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-living]"), drawLeaders);
  }


  /* Eternal flow: one shared WebGL renderer, hand-made flow maps, 29 Dec 2026. */
  var flowScenes = [];
  var flowGL = null;
  var flowCanvas = null;
  var flowProg = null;
  var flowOK = false;
  var flowLost = false;
  var flowRaf = 0;
  var flowRunning = false;
  var flowT0 = 0;

  function flowFallback(host) {
    host.classList.remove("is-flowing");
    var c = host.querySelector("canvas.ne-flow-canvas");
    if (c) c.style.opacity = "0";
    if (host.getAttribute("data-living") === "hero") host.classList.remove("is-living");
    else setupVideo(host);
  }

  function initFlowGL() {
    if (flowGL || flowLost) return flowOK;
    flowCanvas = document.createElement("canvas");
    flowGL = flowCanvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
    if (!flowGL) return false;
    var vs = "attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}";
    var fs = [
      "precision mediump float;",
      "varying vec2 v;",
      "uniform sampler2D uArt;",
      "uniform sampler2D uFlow;",
      "uniform vec4 uMap;",
      "uniform float uPhase;",
      "uniform float uTime;",
      "uniform float uStrength;",
      "uniform float uWave;",
      "uniform float uGlow;",
      "uniform vec3 uRip0;",
      "uniform vec3 uRip1;",
      "uniform vec3 uRip2;",
      "uniform float uAspect;",
      "uniform float uBeatAge;",
      "uniform vec2 uBeatCentre;",
      "vec2 ripple(vec3 rip, vec2 uv, float mask){",
      "  if (rip.z < 0.0) return vec2(0.0);",
      "  vec2 d = (uv - rip.xy) * vec2(uAspect, 1.0);",
      "  float dist = length(d);",
      "  float front = rip.z * 0.38;",
      "  float ring = sin((dist - front) * 42.0) * exp(-rip.z * 1.15) * exp(-abs(dist - front) * 6.5);",
      "  vec2 n = dist > 0.0008 ? d / dist : vec2(0.0);",
      "  return n * ring * 0.034 * (0.45 + 0.55 * mask);",
      "}",
      // DALI heartbeat spec v2: one visible ring leaves the centre D on each whole second.
  "float heartRing(vec2 uv){",
  "  if (uBeatAge < 0.0 || uBeatAge > 0.94) return 0.0;",
  "  vec2 d = (uv - uBeatCentre) * vec2(uAspect, 1.0);",
  "  float dist = length(d);",
  "  float front = 0.09 + uBeatAge * 0.56;",
  "  float band = (dist - front) / 0.055;",
  "  float env = exp(-band * band);",
  "  float fade = (1.0 - smoothstep(0.55, 0.94, uBeatAge)) * smoothstep(0.0, 0.04, uBeatAge);",
  "  return env * fade;",
  "}",
  "vec2 heartShift(vec2 uv){",
  "  float ring = heartRing(uv);",
  "  if (ring == 0.0) return vec2(0.0);",
  "  vec2 d = (uv - uBeatCentre) * vec2(uAspect, 1.0);",
  "  float dist = length(d);",
  "  float front = 0.09 + uBeatAge * 0.56;",
  "  vec2 n = dist > 0.0008 ? d / dist : vec2(0.0);",
  "  return n * sin((dist - front) / 0.055 * 3.14159) * ring * 0.042;",
  "}",
      "void main(){",
      "  vec2 cuv = vec2(v.x, 1.0 - v.y);",
      "  vec2 uv = (cuv - uMap.xy) / uMap.zw;",
      "  vec4 fm = texture2D(uFlow, clamp(uv, 0.0, 1.0));",
      "  vec2 dir = fm.rg * 2.0 - 1.0;",
      "  float mask = fm.b;",
      "  float dl = length(dir);",
      "  dir = dl > 0.05 ? dir / dl : vec2(0.0);",
      "  vec2 perp = vec2(-dir.y, dir.x);",
      "  float p0 = uPhase;",
      "  float p1 = fract(uPhase + 0.5);",
      "  float blend = abs(p0 * 2.0 - 1.0);",
      "  float wave = sin(dot(uv, perp) * 28.0 + dot(uv, dir) * 10.0 - uTime * 2.6);",
      "  wave += 0.45 * sin(dot(uv, dir) * 22.0 - uTime * 1.7);",
      "  vec2 und = perp * wave * uWave * mask;",
      "  vec2 rip = ripple(uRip0, uv, mask) + ripple(uRip1, uv, mask) + ripple(uRip2, uv, mask) + heartShift(uv);",
      "  vec2 a = uv - dir * p0 * uStrength * mask + und + rip;",
      "  vec2 b = uv - dir * p1 * uStrength * mask + und + rip;",
      "  vec4 ca = texture2D(uArt, clamp(a, 0.0, 1.0));",
      "  vec4 cb = texture2D(uArt, clamp(b, 0.0, 1.0));",
      "  vec4 col = mix(ca, cb, blend);",
      "  float pulse = 0.5 + 0.5 * sin(dot(uv, dir) * 36.0 - uTime * 3.1);",
      "  col.rgb += col.rgb * (pulse - 0.35) * uGlow * mask;",
      "  float hRing = heartRing(uv);",
  "  col.rgb += (vec3(0.18, 0.21, 0.28) + col.rgb * 0.22) * hRing * col.a;",
      "  gl_FragColor = col;",
      "}"
    ].join("\n");
    function shader(type, src) {
      var s = flowGL.createShader(type);
      flowGL.shaderSource(s, src);
      flowGL.compileShader(s);
      if (!flowGL.getShaderParameter(s, flowGL.COMPILE_STATUS)) return null;
      return s;
    }
    var vsh = shader(flowGL.VERTEX_SHADER, vs);
    var fsh = shader(flowGL.FRAGMENT_SHADER, fs);
    if (!vsh || !fsh) return false;
    flowProg = flowGL.createProgram();
    flowGL.attachShader(flowProg, vsh);
    flowGL.attachShader(flowProg, fsh);
    flowGL.linkProgram(flowProg);
    if (!flowGL.getProgramParameter(flowProg, flowGL.LINK_STATUS)) return false;
    flowGL.useProgram(flowProg);
    var buf = flowGL.createBuffer();
    flowGL.bindBuffer(flowGL.ARRAY_BUFFER, buf);
    flowGL.bufferData(flowGL.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), flowGL.STATIC_DRAW);
    var loc = flowGL.getAttribLocation(flowProg, "p");
    flowGL.enableVertexAttribArray(loc);
    flowGL.vertexAttribPointer(loc, 2, flowGL.FLOAT, false, 0, 0);
    flowCanvas.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      flowLost = true;
      flowOK = false;
      flowRunning = false;
      flowScenes.forEach(function (s) { flowFallback(s.host); });
    });
    flowOK = true;
    return true;
  }

  function makeTex(img, premul) {
    var gl = flowGL;
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    return tex;
  }

  function coverParams(scene) {
    var canvas = scene.out;
    var cw = canvas.clientWidth || 1;
    var ch = canvas.clientHeight || 1;
    var img = scene.img;
    var iw = img.naturalWidth || 4;
    var ih = img.naturalHeight || 3;
    if (scene.hero) return { x: 0, y: 0, w: 1, h: 1, aspect: iw / ih };
    var scale = Math.max(cw / iw, ch / ih);
    var dw = iw * scale, dh = ih * scale;
    return { x: (cw - dw) / 2 / cw, y: (ch - dh) / 2 / ch, w: dw / cw, h: dh / ch, aspect: iw / ih };
  }

  function drawScene(scene, now) {
    var gl = flowGL;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = Math.max(1, Math.round(scene.out.clientWidth * dpr));
    var h = Math.max(1, Math.round(scene.out.clientHeight * dpr));
    if (flowCanvas.width !== w || flowCanvas.height !== h) {
      flowCanvas.width = w;
      flowCanvas.height = h;
    }
    if (scene.out.width !== w || scene.out.height !== h) {
      scene.out.width = w;
      scene.out.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    var map = coverParams(scene);
    var t = (now - flowT0) / 1000;
    var phase = (t / scene.period) % 1;
    gl.uniform4f(scene.uMap, map.x, map.y, map.w, map.h);
    gl.uniform1f(scene.uPhase, phase);
    gl.uniform1f(scene.uTime, t % 240);
    gl.uniform1f(scene.uStrength, scene.strength);
    gl.uniform1f(scene.uWave, scene.wave);
    gl.uniform1f(scene.uGlow, scene.glow);
    gl.uniform1f(scene.uAspect, map.aspect);
    for (var i = 0; i < 3; i++) {
      var rip = scene.rips[i];
      var age = rip.t0 ? (now - rip.t0) / 1000 : -1;
      if (age > 2.4) age = -1;
      gl.uniform3f(scene.uRip[i], rip.x, rip.y, age);
    }
    // Heartbeat ripple from the D badge centre (DALI heartbeat spec v1), on the shared server clock.
    var hb = window.DaliHeartbeat;
    if (scene.badge && hb && !reduced()) {
      var c = beatCentre(scene, map);
      gl.uniform1f(scene.uBeatAge, hb.age());
      gl.uniform2f(scene.uBeatCentre, c.x, c.y);
    } else {
      gl.uniform1f(scene.uBeatAge, -1);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, scene.artTex);
    gl.uniform1i(scene.uArt, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, scene.flowTex);
    gl.uniform1i(scene.uFlow, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    var ctx = scene.ctx;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(flowCanvas, 0, 0);
  }

  /* Centre of the D badge in artwork UV, allowing for the canvas extending past the host and cover cropping. */
  function beatCentre(scene, map) {
    var cr = scene.out.getBoundingClientRect();
    var br = scene.badge.getBoundingClientRect();
    if (!cr.width || !cr.height) return { x: 0.5, y: 0.5 };
    var px = (br.left + br.width / 2 - cr.left) / cr.width;
    var py = (br.top + br.height / 2 - cr.top) / cr.height;
    return { x: (px - map.x) / map.w, y: (py - map.y) / map.h };
  }

  function flowFrame(now) {
    if (!flowRunning || !flowOK) return;
    var any = false;
    flowScenes.forEach(function (scene) {
      if (!scene.visible || !scene.ready || document.hidden || reduced()) return;
      any = true;
      drawScene(scene, now);
    });
    if (any) flowRaf = requestAnimationFrame(flowFrame);
    else flowRunning = false;
  }

  function flowStart() {
    if (flowRunning || !flowOK || reduced() || document.hidden) return;
    if (!flowT0) flowT0 = performance.now();
    flowRunning = true;
    flowRaf = requestAnimationFrame(flowFrame);
  }

  function addRipple(scene, x, y, now) {
    var slot = scene.rips[scene.ripI % 3];
    slot.x = x; slot.y = y; slot.t0 = now || performance.now();
    scene.ripI++;
  }

  function pointerToImage(scene, e) {
    var r = scene.out.getBoundingClientRect();
    var cx = (e.clientX - r.left) / (r.width || 1);
    var cy = (e.clientY - r.top) / (r.height || 1);
    var map = coverParams(scene);
    return { x: (cx - map.x) / map.w, y: (cy - map.y) / map.h };
  }

  function setupFlow(host) {
    var sceneId = host.getAttribute("data-living") || "hero";
    var img = host.querySelector(sceneId === "hero" ? ".ne-stage-art-img" : ".ne-art-img");
    if (!img) { flowFallback(host); return; }
    if (reduced()) return;
    if (!initFlowGL()) { flowFallback(host); return; }

    var out = document.createElement("canvas");
    out.className = "ne-flow-canvas";
    out.setAttribute("aria-hidden", "true");
    var video = host.querySelector("video.ne-art-video");
    if (video) host.insertBefore(out, video.nextSibling);
    else host.insertBefore(out, img.nextSibling);
    var ctx = out.getContext("2d");
    if (!ctx) { flowFallback(host); return; }

    var tune = {
      hero: { strength: 0.062, wave: 0.016, glow: 0.16, period: 2.6 },
      one: { strength: 0.055, wave: 0.018, glow: 0.12, period: 2.4 },
      "one-prism": { strength: 0.06, wave: 0.017, glow: 0.14, period: 2.4 },
      two: { strength: 0.07, wave: 0.014, glow: 0.28, period: 2.2 },
      three: { strength: 0.06, wave: 0.016, glow: 0.22, period: 2.5 }
    }[sceneId] || { strength: 0.055, wave: 0.016, glow: 0.16, period: 2.4 };

    var gl = flowGL;
    var scene = {
      host: host, out: out, ctx: ctx, img: img, hero: sceneId === "hero",
      strength: tune.strength, wave: tune.wave, glow: tune.glow, period: tune.period,
      ready: false, visible: false, ripI: 0,
      rips: [{ x: 0.5, y: 0.5, t0: 0 }, { x: 0.5, y: 0.5, t0: 0 }, { x: 0.5, y: 0.5, t0: 0 }],
      uMap: gl.getUniformLocation(flowProg, "uMap"),
      uPhase: gl.getUniformLocation(flowProg, "uPhase"),
      uTime: gl.getUniformLocation(flowProg, "uTime"),
      uStrength: gl.getUniformLocation(flowProg, "uStrength"),
      uWave: gl.getUniformLocation(flowProg, "uWave"),
      uGlow: gl.getUniformLocation(flowProg, "uGlow"),
      uAspect: gl.getUniformLocation(flowProg, "uAspect"),
      uArt: gl.getUniformLocation(flowProg, "uArt"),
      uFlow: gl.getUniformLocation(flowProg, "uFlow"),
      uRip: [0,1,2].map(function (i) { return gl.getUniformLocation(flowProg, "uRip" + i); }),
      uBeatAge: gl.getUniformLocation(flowProg, "uBeatAge"),
      uBeatCentre: gl.getUniformLocation(flowProg, "uBeatCentre"),
      badge: host.querySelector(".ne-core, .ne-art-d")
    };
    flowScenes.push(scene);

    var flowImg = new Image();
    var artReady = false, mapReady = false;
    function maybeReady() {
      if (!artReady || !mapReady || flowLost) return;
      scene.artTex = makeTex(img, true);
      scene.flowTex = makeTex(flowImg, false);
      scene.ready = true;
      host.classList.add("is-flowing");
      if (scene.hero) host.classList.add("is-living");
      if (video) { video.pause(); }
      if (scene.visible) flowStart();
    }
    function artLoaded() { artReady = true; maybeReady(); }
    if (img.complete && img.naturalWidth) artLoaded();
    else img.addEventListener("load", artLoaded);
    flowImg.onload = function () { mapReady = true; maybeReady(); };
    flowImg.onerror = function () { flowFallback(host); };
    flowImg.src = "/assets/art/flow/" + sceneId + "-flow.png";

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        scene.visible = entries[0].isIntersecting;
        if (scene.visible && !document.hidden) flowStart();
      }, { rootMargin: "140px" }).observe(host);
    } else {
      scene.visible = true;
      flowStart();
    }

    var lastMove = 0;
    host.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest(".ne-lab")) return;
      if (!scene.ready || reduced()) return;
      var p = pointerToImage(scene, e);
      addRipple(scene, p.x, p.y);
      host.classList.add("is-touched");
      window.setTimeout(function () { host.classList.remove("is-touched"); }, 700);
    });
    host.addEventListener("pointermove", function (e) {
      if (!scene.ready || reduced()) return;
      var now = performance.now();
      if (now - lastMove < 90) return;
      lastMove = now;
      var p = pointerToImage(scene, e);
      addRipple(scene, p.x, p.y, now);
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) flowStart();
  });
  if (reduce && reduce.addEventListener) reduce.addEventListener("change", function () {
    if (reduced()) {
      flowRunning = false;
      flowScenes.forEach(function (s) {
        s.host.classList.remove("is-flowing");
        if (s.hero) s.host.classList.remove("is-living");
      });
    } else flowStart();
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-living]"), function (host) {
    bindLabels(host);
    setupFlow(host);
    var media = host.querySelector("img");
    if (media && !media.complete) media.addEventListener("load", function () { drawLeaders(host); });
  });
  refreshAll();
  window.addEventListener("resize", refreshAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshAll);
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(refreshAll);
    Array.prototype.forEach.call(document.querySelectorAll("[data-living]"), function (host) { ro.observe(host); });
  }
})();
