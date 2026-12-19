/* Merry Christmas: gentle falling snow and a Snow On / Off toggle. Respects prefers-reduced-motion. */
(function () {
  var KEY = 'dali-snow';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var on = saved === null ? !reduce : saved === 'on';

  var lights = document.querySelector('.xc-lights');
  if (lights && !lights.children.length) {
    var n = Math.ceil(window.innerWidth / 34) + 1;
    for (var k = 0; k < n; k++) {
      var b = document.createElement('i');
      b.style.left = (k * 34 + 8) + 'px';
      b.style.setProperty('--d', ((k % 5) * 0.45) + 's');
      lights.appendChild(b);
    }
  }

  var canvas = document.createElement('canvas');
  canvas.className = 'xc-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var flakes = [], raf = null, w = 0, h = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.round(Math.min(110, Math.max(36, w / 12)));
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.4, s: 0.25 + Math.random() * 0.8, d: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.5 });
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      if (f.x > w + 4) f.x = -4; else if (f.x < -4) f.x = w + 4;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + f.o.toFixed(2) + ')'; ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; ctx.clearRect(0, 0, w, h); }

  var btn = document.querySelector('.xc-snow-toggle');
  function apply() {
    document.documentElement.classList.toggle('xc-snow-off', !on);
    if (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.querySelector('.xc-state').textContent = on ? 'On' : 'Off';
      btn.setAttribute('aria-label', on ? 'Snow is on. Turn snow off' : 'Snow is off. Turn snow on');
    }
    if (on) start(); else stop();
  }
  if (btn) btn.addEventListener('click', function () { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} apply(); });
  window.addEventListener('resize', function () { resize(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } } else if (on) start(); });
  resize();
  apply();
})();
