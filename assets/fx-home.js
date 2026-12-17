/* Homepage atmosphere for www.dali-ai.co.uk, shared with pay.dali-ai.co.uk
   (copied to pay as /fx/fx-home.js; keep the two in step). Progressive enhancement only:
   the page stays readable with JavaScript off and with reduced motion.
   No network requests, storage, sound or tracking. */
(function () {
  "use strict";

  var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var running = false;
  var raf = 0;
  var gl = null;
  var glCanvas = null;
  var flowCanvas = null;
  var prog = null;
  var uniforms = {};
  var startMs = 0;
  var hero = null;
  var stage = null;
  var visual = null;
  var heroOnscreen = true;
  var io = null;
  var hidden = document.hidden;
  var pointer = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4, inside: false };
  var tilt = { rx: 0, ry: 0 };
  var scrollY = 0;
  var narrow = false;
  var dpr = 1;

  function reduced() {
    return mq && mq.matches;
  }

  function capDpr() {
    var raw = Math.min(window.devicePixelRatio || 1, narrow ? 1.25 : 1.75);
    return raw < 1 ? 1 : raw;
  }

  function isNarrow() {
    return window.matchMedia("(max-width: 900px)").matches ||
      (window.matchMedia("(pointer: coarse)").matches && window.innerWidth < 980);
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function compile(ctx, type, src) {
    var sh = ctx.createShader(type);
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
      ctx.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function makeProgram(ctx) {
    var vs = compile(ctx, ctx.VERTEX_SHADER,
      "attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}");
    var fs = compile(ctx, ctx.FRAGMENT_SHADER, [
      "precision mediump float;",
      "uniform vec2 u_res;",
      "uniform float u_time;",
      "uniform vec2 u_mouse;",
      "uniform float u_scroll;",
      "uniform float u_hero;",
      "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
      "float noise(vec2 p){",
      "  vec2 i=floor(p);vec2 f=fract(p);",
      "  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));",
      "  vec2 u=f*f*(3.0-2.0*f);",
      "  return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;",
      "}",
      "void main(){",
      "  vec2 uv=gl_FragCoord.xy/u_res;",
      "  vec2 p=uv;",
      "  p.x*=u_res.x/max(u_res.y,1.0);",
      "  float t=u_time*0.085;",
      "  vec2 w=p;",
      "  w+=0.18*vec2(sin(p.y*2.6+t),cos(p.x*2.1-t*0.8));",
      "  w+=0.08*vec2(noise(p*2.4+t),noise(p*2.4-t+3.1));",
      "  w+=u_mouse*0.08;",
      "  float b1=smoothstep(1.15,0.12,length(w-vec2(0.15,0.55)+vec2(sin(t*0.7),cos(t*0.5))*0.12));",
      "  float b2=smoothstep(1.05,0.1,length(w-vec2(1.35,0.35)+vec2(cos(t*0.6),sin(t*0.9))*0.14));",
      "  float b3=smoothstep(1.25,0.18,length(w-vec2(0.7,1.05)+vec2(sin(t*0.4),cos(t*0.7))*0.1));",
      "  float band=0.5+0.5*sin(w.x*3.4-w.y*1.6+t*1.4);",
      "  vec3 violet=vec3(0.61,0.36,1.0);",
      "  vec3 turquoise=vec3(0.18,0.90,0.84);",
      "  vec3 mint=vec3(0.33,0.96,0.68);",
      "  vec3 deep=vec3(0.02,0.025,0.07);",
      "  vec3 col=deep;",
      "  col=mix(col,violet*0.62,b1*0.55);",
      "  col=mix(col,turquoise*0.48,b2*0.42);",
      "  col=mix(col,mint*0.36,b3*0.28);",
      "  col+=turquoise*band*0.035;",
      "  float grid=abs(sin(uv.x*u_res.x/54.0))+abs(sin((uv.y+u_scroll*0.0002)*u_res.y/54.0));",
      "  col+=vec3(0.25,0.45,0.7)*smoothstep(0.08,0.0,grid)*0.05;",
      "  float streak=smoothstep(0.06,0.0,abs(sin((uv.x*1.3+uv.y*2.4-t*0.9)*3.14159)));",
      "  col+=mix(violet,turquoise,uv.x)*streak*0.07;",
      "  float vig=smoothstep(1.2,0.18,length((uv-vec2(0.52,0.42))*vec2(1.25,1.05)));",
      "  col*=0.32+0.68*vig;",
      "  float veil=smoothstep(0.82,0.12,uv.x)*smoothstep(0.95,0.18,uv.y);",
      "  col=mix(col,deep,veil*0.62);",
      "  float g=hash(gl_FragCoord.xy+t)*0.03;",
      "  col+=g;",
      "  gl_FragColor=vec4(col,1.0);",
      "}"
    ].join(""));
    if (!vs || !fs) return null;
    var p = ctx.createProgram();
    ctx.attachShader(p, vs);
    ctx.attachShader(p, fs);
    ctx.bindAttribLocation(p, 0, "a_pos");
    ctx.linkProgram(p);
    ctx.deleteShader(vs);
    ctx.deleteShader(fs);
    if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) {
      ctx.deleteProgram(p);
      return null;
    }
    var buf = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
    ctx.enableVertexAttribArray(0);
    ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);
    return p;
  }

  function loc(name) {
    if (!uniforms[name]) uniforms[name] = gl.getUniformLocation(prog, name);
    return uniforms[name];
  }

  function resizeGl() {
    if (!glCanvas || !gl) return;
    dpr = capDpr();
    var box = (hero || glCanvas.parentElement || document.body).getBoundingClientRect();
    var w = Math.max(1, Math.round((box.width || window.innerWidth) * dpr));
    var h = Math.max(1, Math.round((box.height || window.innerHeight) * dpr));
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = w;
      glCanvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function resizeFlow() {
    if (!flowCanvas || !visual) return;
    var r = visual.getBoundingClientRect();
    var pd = capDpr();
    var w = Math.max(1, Math.round(r.width * pd));
    var h = Math.max(1, Math.round(r.height * pd));
    if (flowCanvas.width !== w || flowCanvas.height !== h) {
      flowCanvas.width = w;
      flowCanvas.height = h;
    }
  }

  function heroAmount() {
    if (!hero) return 1;
    var r = hero.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    var vis = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    return Math.max(0, Math.min(1, vis / Math.min(r.height, vh)));
  }

  function pointsInVisual() {
    if (!visual || !flowCanvas) return [];
    var box = visual.getBoundingClientRect();
    var pts = [];
    visual.querySelectorAll(".hv-coin, .hv-paycard").forEach(function (el) {
      var r = el.getBoundingClientRect();
      pts.push({
        x: ((r.left + r.width / 2) - box.left) / Math.max(box.width, 1),
        y: ((r.top + r.height / 2) - box.top) / Math.max(box.height, 1)
      });
    });
    return pts;
  }

  function drawFlows(now) {
    if (!flowCanvas || !heroOnscreen) return;
    var ctx = flowCanvas.getContext("2d");
    if (!ctx) return;
    var w = flowCanvas.width;
    var h = flowCanvas.height;
    ctx.clearRect(0, 0, w, h);
    var pts = pointsInVisual();
    if (pts.length < 2) return;
    var t = (now - startMs) / 1000;
    var pairs = [];
    var i;
    for (i = 0; i < pts.length - 1; i++) pairs.push([pts[i], pts[i + 1]]);
    if (pts.length > 2) pairs.push([pts[0], pts[pts.length - 1]]);
    ctx.lineWidth = Math.max(1, dpr * 0.9);
    ctx.lineCap = "round";
    for (i = 0; i < pairs.length; i++) {
      var a = pairs[i][0];
      var b = pairs[i][1];
      var mx = (a.x + b.x) / 2 + (a.y - b.y) * 0.16;
      var my = (a.y + b.y) / 2 - (a.x - b.x) * 0.16;
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.quadraticCurveTo(mx * w, my * h, b.x * w, b.y * h);
      var g = ctx.createLinearGradient(a.x * w, a.y * h, b.x * w, b.y * h);
      g.addColorStop(0, "rgba(155,92,255,0.0)");
      g.addColorStop(0.5, "rgba(46,230,214,0.28)");
      g.addColorStop(1, "rgba(67,245,174,0.0)");
      ctx.strokeStyle = g;
      ctx.stroke();
      var bead = (t * 0.22 + i * 0.17) % 1;
      var ox = (1 - bead) * (1 - bead) * a.x + 2 * (1 - bead) * bead * mx + bead * bead * b.x;
      var oy = (1 - bead) * (1 - bead) * a.y + 2 * (1 - bead) * bead * my + bead * bead * b.y;
      var rad = (narrow ? 2.2 : 3.2) * dpr;
      var glow = ctx.createRadialGradient(ox * w, oy * h, 0, ox * w, oy * h, rad * 5);
      glow.addColorStop(0, "rgba(190,240,255,0.95)");
      glow.addColorStop(0.35, "rgba(46,230,214,0.55)");
      glow.addColorStop(1, "rgba(155,92,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ox * w, oy * h, rad * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function applyTilt() {
    if (!stage) return;
    /* Phones: leave the hero visual alone so the orbit spin stays on the compositor while scrolling. */
    if (narrow) return;
    var targetRy = 0;
    var targetRx = 0;
    if (pointer.inside) {
      targetRy = (pointer.x - 0.5) * 10;
      targetRx = (0.5 - pointer.y) * 7;
    }
    tilt.ry += (targetRy - tilt.ry) * 0.08;
    tilt.rx += (targetRx - tilt.rx) * 0.08;
    var par = Math.max(-14, Math.min(14, (scrollY || window.scrollY || 0) * -0.03));
    var idle = Math.sin((performance.now() - startMs) / 1400) * 1.2;
    var el = stage.querySelector(".hv") || stage;
    el.style.transform = "translate3d(0," + par.toFixed(2) + "px,0) rotateX(" +
      (tilt.rx + idle * 0.3).toFixed(3) + "deg) rotateY(" + (tilt.ry + idle).toFixed(3) + "deg)";
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    if (hidden) return;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    if (gl && prog) {
      if (heroOnscreen || heroAmount() > 0.02) {
        gl.useProgram(prog);
        gl.uniform2f(loc("u_res"), glCanvas.width, glCanvas.height);
        gl.uniform1f(loc("u_time"), (now - startMs) / 1000);
        gl.uniform2f(loc("u_mouse"), pointer.x, 1 - pointer.y);
        gl.uniform1f(loc("u_scroll"), window.scrollY || 0);
        gl.uniform1f(loc("u_hero"), heroAmount());
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
    if (heroOnscreen) {
      drawFlows(now);
      applyTilt();
    }
    if (heroOnscreen || heroAmount() > 0.02) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!running || hidden || raf) return;
    raf = requestAnimationFrame(frame);
  }

  function onPointer(e) {
    if (!hero) return;
    if (e.pointerType && e.pointerType !== "mouse") return;
    var r = hero.getBoundingClientRect();
    if (!r.width || !r.height) return;
    pointer.tx = (e.clientX - r.left) / r.width;
    pointer.ty = (e.clientY - r.top) / r.height;
    pointer.inside = true;
  }

  function onLeave() {
    pointer.inside = false;
    pointer.tx = 0.5;
    pointer.ty = 0.4;
  }

  function onScroll() {
    scrollY = window.scrollY || 0;
  }

  function onVis() {
    hidden = document.hidden;
    if (!hidden) kick();
  }

  function onResize() {
    narrow = isNarrow();
    resizeGl();
    resizeFlow();
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (io) { io.disconnect(); io = null; }
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVis);
    if (hero) hero.removeEventListener("pointerleave", onLeave);
    if (glCanvas && glCanvas.parentNode) glCanvas.parentNode.removeChild(glCanvas);
    if (flowCanvas && flowCanvas.parentNode) flowCanvas.parentNode.removeChild(flowCanvas);
    glCanvas = flowCanvas = gl = prog = null;
    uniforms = {};
    if (stage) {
      var el = stage.querySelector(".hv") || stage;
      el.style.transform = "";
    }
    document.documentElement.classList.remove("w3-fx-on", "w3-fx-webgl");
  }

  function start() {
    if (running || reduced()) return;
    hero = $(".w3-hero");
    if (!hero) return;
    visual = $(".hv", hero);
    stage = $(".hv-stage", hero) || visual;
    narrow = isNarrow();
    startMs = performance.now();
    scrollY = window.scrollY || 0;

    glCanvas = document.createElement("canvas");
    glCanvas.className = "w3-fx-aurora";
    glCanvas.setAttribute("aria-hidden", "true");
    try {
      gl = glCanvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: "default"
      });
    } catch (err) {
      gl = null;
    }
    if (gl) {
      prog = makeProgram(gl);
      if (!prog) gl = null;
    }
    if (gl && prog) {
      var bg = hero.querySelector(".w3-hero-bg") || hero;
      bg.appendChild(glCanvas);
      document.documentElement.classList.add("w3-fx-webgl");
      resizeGl();
    } else if (glCanvas.parentNode) {
      glCanvas.parentNode.removeChild(glCanvas);
      glCanvas = null;
    }

    if (visual) {
      flowCanvas = document.createElement("canvas");
      flowCanvas.className = "w3-fx-flows";
      flowCanvas.setAttribute("aria-hidden", "true");
      visual.appendChild(flowCanvas);
      resizeFlow();
    }

    document.documentElement.classList.add("w3-fx-on");
    running = true;
    hidden = document.hidden;

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    hero.addEventListener("pointerleave", onLeave);

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.target === hero) heroOnscreen = en.isIntersecting;
        });
        if (heroOnscreen && !hidden) kick();
      }, { threshold: 0.02 });
      io.observe(hero);
    }

    kick();
  }

  function onMotionChange() {
    if (reduced()) stop();
    else start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (!reduced()) start();
    });
  } else if (!reduced()) {
    start();
  }
  if (mq) {
    if (mq.addEventListener) mq.addEventListener("change", onMotionChange);
    else if (mq.addListener) mq.addListener(onMotionChange);
  }

  // For single page apps (pay.dali-ai.co.uk): re-attach after the hero mounts,
  // detach when it unmounts. Plain pages never need to call these.
  window.DaliFx = {
    restart: function () { stop(); if (!reduced()) start(); },
    stop: stop
  };
})();
