/*! DALI heartbeat spec v2 (1 Jan 2027).
 *  One shared heartbeat for every animated DALI D: www.dali-ai.co.uk, DALI One, DALI Two,
 *  and DALI Three later. Keep every copy of this file identical.
 *
 *  Spec
 *  - Period: exactly 1000 ms. ONE single beat per period. No double "lub-dub".
 *  - Alignment: each beat starts on a whole UTC second of server time.
 *  - D badge: scale 1.000 -> 1.085, reached 130 ms after the beat, then a gentle ease back
 *    to 1.000 by the end of the second. A soft glow swells with the same curve.
 *  - Ripple: on each beat a soft ring leaves the D's centre and travels out through the
 *    painting (radial displacement in the eternal-flow shader), fading out before the next beat.
 *  - Clock: device time = performance.timeOrigin + performance.now(), corrected by an offset
 *    to server time (see sync below). Driven by requestAnimationFrame, never setInterval.
 *  - prefers-reduced-motion: no pulse, no ripple. Paused while the tab is hidden or the D is off screen.
 *  - No sound.
 *
 *  Clock sync (corrects device clock skew so screens side by side beat together)
 *  - mode "endpoint": GET a tiny same-origin endpoint returning {"now": Date.now()} (millisecond precision).
 *    3 samples, keep the one with the smallest round trip; offset = server - (t0 + t1) / 2.
 *  - mode "date": HEAD the same origin and read the HTTP Date header (1 s resolution, GitHub Pages).
 *    Samples are taken back to back until the Date second rolls over; the rollover instant is
 *    bracketed and its middle is taken as the server's whole second. Repeated 3 times, keep the
 *    tightest bracket.
 *  - Re-synced every 5 minutes. If every request fails, the device clock is used unchanged.
 */
(function (root) {
  "use strict";
  var SPEC = {
    version: 2,
    periodMs: 1000,
    peakMs: 130,
    scalePeak: 1.085,
    rippleStart: 0.09,
    rippleSpeed: 0.56,
    rippleWidth: 0.055,
    rippleAmp: 0.042,
    rippleLight: 0.24,
    resyncMs: 5 * 60 * 1000
  };

  var offset = 0;          // server time minus device time, ms
  var syncState = { mode: "device", source: "device", accuracyMs: null, rttMs: null, samples: 0, at: 0, ok: false };
  var listeners = [];

  function deviceNow() { return performance.timeOrigin + performance.now(); }
  function now() { return deviceNow() + offset; }
  function phase(t) {
    var p = ((t === undefined ? now() : t) % SPEC.periodMs) / SPEC.periodMs;
    return p < 0 ? p + 1 : p;
  }
  function age(t) { return phase(t) * SPEC.periodMs / 1000; }

  /* 0 at the beat, 1 at peakMs, back to 0 at the end of the second. Smooth at both ends. */
  function level(p) {
    if (p === undefined) p = phase();
    var k = SPEC.peakMs / SPEC.periodMs;
    if (p < k) { var a = p / k; return a * a * (3 - 2 * a); }
    var b = (p - k) / (1 - k);
    return Math.pow(0.5 + 0.5 * Math.cos(Math.PI * b), 1.35);
  }
  function scale(p) { return 1 + (SPEC.scalePeak - 1) * level(p); }

  /* ---------- clock sync ---------- */
  function sampleEndpoint(url) {
    var t0 = deviceNow();
    return fetch(url, { cache: "no-store", credentials: "omit" }).then(function (r) {
      if (!r.ok) throw new Error("time " + r.status);
      return r.json();
    }).then(function (j) {
      var t1 = deviceNow();
      if (!j || typeof j.now !== "number") throw new Error("time body");
      return { offset: j.now - (t0 + t1) / 2, rtt: t1 - t0, accuracy: (t1 - t0) / 2 };
    });
  }

  function headDate(url) {
    var sep = url.indexOf("?") >= 0 ? "&" : "?";
    var t0 = deviceNow();
    return fetch(url + sep + "dalihb=" + Math.random().toString(36).slice(2), { method: "HEAD", cache: "no-store", credentials: "omit" }).then(function (r) {
      var t1 = deviceNow();
      var d = Date.parse(r.headers.get("date") || "");
      if (!isFinite(d)) throw new Error("no date");
      return { date: d, mid: (t0 + t1) / 2, rtt: t1 - t0 };
    });
  }

  /* One rollover bracket: keep requesting until the Date second changes (max ~2.5 s). */
  function rollover(url) {
    var prev = null, count = 0, start = deviceNow();
    function step() {
      return headDate(url).then(function (s) {
        count++;
        if (prev && s.date > prev.date) {
          var width = s.mid - prev.mid;
          // The server's whole second s.date happened between the two midpoints.
          return { offset: s.date - (s.mid + prev.mid) / 2, rtt: Math.min(s.rtt, prev.rtt), accuracy: width / 2 + Math.min(s.rtt, prev.rtt) / 2, width: width };
        }
        prev = s;
        if (count > 40 || deviceNow() - start > 2500) throw new Error("no rollover");
        return step();
      });
    }
    return step();
  }

  function best(list, key) {
    var b = null;
    for (var i = 0; i < list.length; i++) if (list[i] && (!b || list[i][key] < b[key])) b = list[i];
    return b;
  }

  function runSamples(fn, n, key) {
    var out = [];
    function next(i) {
      if (i >= n) return Promise.resolve(out);
      return fn().then(function (s) { out.push(s); }, function () { out.push(null); }).then(function () { return next(i + 1); });
    }
    return next(0);
  }

  function sync(opts) {
    opts = opts || {};
    var mode = opts.mode || "date";
    var url = opts.url || (mode === "endpoint" ? "/api/dali-time" : "/");
    var job;
    if (mode === "endpoint") {
      job = runSamples(function () { return sampleEndpoint(url); }, 3, "rtt").then(function (list) {
        var b = best(list, "rtt");
        if (b) return { b: b, source: "endpoint" };
        // Endpoint unavailable: fall back to the Date header on the same origin.
        return runSamples(function () { return rollover("/"); }, 3, "width").then(function (l2) {
          return { b: best(l2, "width"), source: "date" };
        });
      });
    } else {
      job = runSamples(function () { return rollover(url); }, 3, "width").then(function (list) {
        return { b: best(list, "width"), source: "date" };
      });
    }
    return job.then(function (res) {
      syncState.samples++;
      if (res.b) {
        offset = res.b.offset;
        syncState.mode = mode;
        syncState.source = res.source;
        syncState.accuracyMs = Math.round(res.b.accuracy * 10) / 10;
        syncState.rttMs = Math.round(res.b.rtt * 10) / 10;
        syncState.offsetMs = Math.round(offset * 10) / 10;
        syncState.ok = true;
      } else {
        syncState.ok = false;
        syncState.source = syncState.at ? syncState.source : "device";
      }
      syncState.at = Date.now();
      listeners.forEach(function (f) { try { f(syncState); } catch (e) {} });
      return syncState;
    }, function () { syncState.ok = false; return syncState; });
  }

  var syncTimer = 0;
  function startSync(opts) {
    sync(opts);
    if (syncTimer) clearTimeout(syncTimer);
    (function again() {
      syncTimer = setTimeout(function () {
        if (!document.hidden) sync(opts);
        again();
      }, SPEC.resyncMs);
    })();
  }

  /* ---------- D badge pulse ---------- */
  var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)");
  function reduced() { return !!(reduce && reduce.matches); }
  var badges = [];
  var raf = 0;

  function applyBadge(b, lv) {
    var s = 1 + (SPEC.scalePeak - 1) * lv;
    b.el.style.transform = b.base + " scale(" + s.toFixed(4) + ")";
    b.el.style.setProperty("--dali-beat", lv.toFixed(3));
  }
  function restBadge(b) {
    b.el.style.transform = b.base;
    b.el.style.setProperty("--dali-beat", "0");
  }

  function frame() {
    raf = 0;
    if (reduced() || document.hidden) { badges.forEach(restBadge); return; }
    var lv = level();
    var any = false;
    for (var i = 0; i < badges.length; i++) {
      var b = badges[i];
      if (!b.visible) continue;
      any = true;
      applyBadge(b, lv);
    }
    if (any) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !reduced() && !document.hidden) raf = requestAnimationFrame(frame); }

  function watch(selector) {
    var els = Array.prototype.slice.call(document.querySelectorAll(selector));
    els.forEach(function (el) {
      if (el._daliBeat) return;
      el._daliBeat = true;
      // Badges are centred with translate(-50%, -50%). A badge that is not centred can set
      // data-dali-beat-base to its own base transform ("" for none).
      var base = el.getAttribute("data-dali-beat-base");
      if (base === null) base = "translate(-50%, -50%)";
      var b = { el: el, base: base, visible: true };
      el.classList.add("dali-beat");
      badges.push(b);
      if ("IntersectionObserver" in root) {
        b.visible = false;
        new IntersectionObserver(function (es) {
          b.visible = es[0].isIntersecting;
          if (b.visible) kick(); else restBadge(b);
        }, { rootMargin: "120px" }).observe(el);
      }
    });
    kick();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; }
    else kick();
  });
  if (reduce && reduce.addEventListener) reduce.addEventListener("change", function () {
    if (reduced()) { if (raf) cancelAnimationFrame(raf); raf = 0; badges.forEach(restBadge); }
    else kick();
  });

  /* Website boot: <script src="/assets/dali-heartbeat.js" data-dali-sync="date" defer>. */
  var tag = document.currentScript;
  var auto = tag && tag.getAttribute("data-dali-sync");
  if (auto) {
    startSync({ mode: auto, url: tag.getAttribute("data-dali-time") || undefined });
    watch(tag.getAttribute("data-dali-badges") || ".ne-core, .ne-art-d");
  }

  root.DaliHeartbeat = {
    SPEC: SPEC,
    now: now,
    deviceNow: deviceNow,
    phase: phase,
    age: age,
    level: level,
    scale: scale,
    sync: sync,
    startSync: startSync,
    watch: watch,
    reduced: reduced,
    state: function () { return syncState; },
    offset: function () { return offset; },
    onSync: function (f) { listeners.push(f); }
  };
})(window);
