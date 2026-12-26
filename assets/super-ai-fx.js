/* DALI One showcase helper (preview, 20 Dec 2026). Self-contained and scoped to #dali-super-ai-showcase.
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

/* TRY DALI ONE prompt box (preview, 21 Dec 2026): 5 free prompts per day with no sign in.
   Calls POST /api/widget/trial, and falls back to the concierge /api/widget/chat if the trial endpoint is not there.
   Count is kept in localStorage (dali_super_ai_trial_used) as {day, used}, keyed by the UTC date so it resets each day, matching the server. remainingPrompts === 0 or HTTP 429 also ends the trial.
   Replies are rendered with DOM nodes only (no innerHTML). */
(function () {
  var box = document.getElementById("dsa-try");
  if (!box) return;
  var MAX = 5, KEY = "dali_super_ai_trial_used", BASE = "https://one.dali-ai.co.uk";
  var WIDGET_KEY = "dali_wk_www_concierge_2026";
  var form = document.getElementById("dsa-try-form");
  var input = document.getElementById("dsa-try-input");
  var run = document.getElementById("dsa-try-run");
  var count = document.getElementById("dsa-try-count");
  var status = document.getElementById("dsa-try-status");
  var statusText = status.querySelector(".dsa-try-status-text");
  var thread = document.getElementById("dsa-try-thread");
  var unlock = document.getElementById("dsa-try-unlock");
  var chips = [].slice.call(box.querySelectorAll(".dsa-try-chip"));
  var modes = [].slice.call(box.querySelectorAll(".dsa-try-mode"));
  var mode = "SMART", busy = false, history = [], trialMissing = false;

  /* Image Generator toggle (owner request, 23 Dec 2026): when on, each prompt is sent as an image request. */
  var imgToggle = document.getElementById("dsa-img-toggle");
  var imgHint = document.getElementById("dsa-img-hint");
  var imgLabel = imgToggle ? imgToggle.querySelector(".dsa-img-toggle-label") : null;
  var basePlaceholder = input.getAttribute("placeholder") || "Ask DALI One anything...";
  var imageMode = false;
  function setImageMode(on) {
    imageMode = !!on;
    box.classList.toggle("is-image-mode", imageMode);
    if (imgToggle) { imgToggle.setAttribute("aria-pressed", imageMode ? "true" : "false"); imgToggle.classList.toggle("is-on", imageMode); }
    if (imgLabel) imgLabel.textContent = imageMode ? "Image Generator: ON" : "Image Generator";
    if (imgHint) imgHint.hidden = !imageMode;
    input.placeholder = imageMode ? "Describe your image..." : basePlaceholder;
  }
  if (imgToggle) imgToggle.addEventListener("click", function () { setImageMode(!imageMode); if (!input.disabled) input.focus(); });

  /* Daily allowance: the stored count belongs to one UTC day (YYYY-MM-DD), the same day the server uses. */
  function today() { return new Date().toISOString().slice(0, 10); }
  var memUsed = 0, memDay = "";
  function used() {
    var day = today();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return memDay === day ? memUsed : 0;
      if (raw.charAt(0) !== "{") return 0; /* older lifetime counter from the 2 prompt trial: start fresh */
      var o = JSON.parse(raw);
      if (!o || o.day !== day) return 0;
      var n = parseFloat(o.used);
      return isNaN(n) ? 0 : Math.max(0, Math.min(MAX, n));
    } catch (e) { return memDay === day ? memUsed : 0; }
  }
  function setUsed(n) {
    memUsed = n; memDay = today();
    try { localStorage.setItem(KEY, JSON.stringify({ day: memDay, used: n })); } catch (e) {}
  }

  /* Decimal daily uses: images use 2.5, so show 2.5 or 5 cleanly (never 2.50 or a truncated 2). */
  function round1(n) { return Math.round(n * 10) / 10; }
  function fmt(n) { return String(round1(n)); }
  function leftNow() { return round1(MAX - used()); }
  function refresh() {
    var left = leftNow();
    count.classList.remove("is-low", "is-done");
    if (left <= 0) { count.textContent = "Daily Free Prompts Used"; count.classList.add("is-done"); lock(); }
    else { count.textContent = fmt(left) + (left === 1 ? " Free Prompt Left Today" : " Free Prompts Left Today"); if (left <= 1) count.classList.add("is-low"); }
  }
  function lock() {
    input.disabled = true; run.disabled = true;
    chips.forEach(function (c) { c.disabled = true; });
    if (imgToggle) imgToggle.disabled = true;
    unlock.hidden = false;
  }

  modes.forEach(function (b) {
    b.addEventListener("click", function () {
      mode = b.getAttribute("data-mode") === "SMART" ? "SMART" : "CONSENSUS";
      modes.forEach(function (o) { var on = o === b; o.classList.toggle("is-active", on); o.setAttribute("aria-checked", on ? "true" : "false"); });
    });
  });
  /* "Open This Prompt In DALI One": carries the typed prompt to the DALI One search bar. */
  var openLink = document.getElementById("dsa-try-open");
  var OPEN = BASE + "/";
  function syncOpen() {
    if (!openLink) return;
    var q = input.value.trim();
    openLink.href = q ? OPEN + "?q=" + encodeURIComponent(q) + "#dali-search" : OPEN + "#dali-search";
  }
  input.addEventListener("input", syncOpen);
  chips.forEach(function (c) {
    c.addEventListener("click", function () { if (input.disabled) return; input.value = c.getAttribute("data-prompt"); syncOpen(); input.focus(); });
  });

  /* Safe markdown-lite rendering */
  function daliText(parent, text) {
    var re = /\bDALI\b/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var s = document.createElement("span"); s.className = "dali-mark"; s.textContent = "DALI"; parent.appendChild(s);
      last = m.index + 4;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function inline(parent, text) {
    var re = /(\*\*[^*\n]+\*\*)|`([^`\n]+)`/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) daliText(parent, text.slice(last, m.index));
      if (m[1]) { var b = document.createElement("strong"); daliText(b, m[1].slice(2, -2)); parent.appendChild(b); }
      else { var ic = document.createElement("code"); ic.className = "d1c-inline-code"; daliText(ic, m[2]); parent.appendChild(ic); }
      last = m.index + m[0].length;
    }
    if (last < text.length) daliText(parent, text.slice(last));
  }
  /* Fenced markdown code blocks render as clean code cards with a Copy button (DW-94). */
  function codeBlock(code, lang) {
    var wrap = el("div", "d1c-code");
    var head = el("div", "d1c-code-head");
    head.appendChild(el("span", "d1c-code-lang", (lang || "Code").toUpperCase()));
    var btn = el("button", "d1c-code-copy");
    btn.type = "button"; btn.setAttribute("aria-label", "Copy code");
    function label(t) { btn.innerHTML = RA_SVG_COPY + "<span></span>"; btn.querySelector("span").textContent = t; }
    label("Copy");
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      copyPlain(code).then(function (ok) { label(ok ? "Copied" : "Copy"); setTimeout(function () { label("Copy"); }, 1500); });
    });
    head.appendChild(btn);
    var pre = el("pre", "d1c-code-pre");
    var c = el("code", "");
    c.textContent = code;
    pre.appendChild(c);
    wrap.appendChild(head); wrap.appendChild(pre);
    return wrap;
  }
  function renderReply(container, src) {
    var para = null, list = null, fence = null, fenceLang = "", fenceLines = [];
    String(src).replace(/\r/g, "").split("\n").forEach(function (raw) {
      var fm = /^\s*```\s*([A-Za-z0-9_+#.-]*)\s*$/.exec(raw);
      if (fence !== null) {
        if (fm) { container.appendChild(codeBlock(fenceLines.join("\n"), fenceLang)); fence = null; fenceLines = []; }
        else fenceLines.push(raw);
        return;
      }
      if (fm || /^\s*```/.test(raw)) {
        para = null; list = null;
        fence = true; fenceLang = fm ? fm[1] : raw.trim().slice(3).trim().split(/\s+/)[0]; fenceLines = [];
        return;
      }
      var line = raw.replace(/^\s*#{1,6}\s+/, "").trim();
      if (!line) { para = null; list = null; return; }
      var li = /^(?:[-*\u2022]|\d+[.)])\s+(.*)$/.exec(line);
      if (li) { para = null; if (!list) { list = document.createElement("ul"); container.appendChild(list); } var item = document.createElement("li"); inline(item, li[1]); list.appendChild(item); return; }
      list = null;
      if (!para) { para = document.createElement("p"); container.appendChild(para); } else para.appendChild(document.createElement("br"));
      inline(para, line);
    });
    if (fence !== null && fenceLines.length) container.appendChild(codeBlock(fenceLines.join("\n"), fenceLang));
  }

  function engineName(x) {
    var t = String(x || "").toLowerCase();
    if (/openai|gpt/.test(t)) return "OpenAI";
    if (/xai|grok/.test(t)) return "xAI Grok";
    if (/gemini|google/.test(t)) return "Google Gemini";
    return null;
  }
  function badges(data, sentMode) {
    var out = [], seen = {};
    var consensus = String(data.routingMode || sentMode).toUpperCase() === "CONSENSUS";
    if (consensus) out.push(["Dali Consensus", true]); else out.push(["Smart Route", true]);
    var list = Array.isArray(data.modelsUsed) ? data.modelsUsed.slice() : [];
    if (data.provider) String(data.provider).split("+").forEach(function (p) { list.push(p); });
    list.forEach(function (x) { var n = engineName(x); if (n && !seen[n]) { seen[n] = 1; out.push([n, false]); } });
    return out;
  }
  function addQuestion(text) {
    var q = document.createElement("div"); q.className = "dsa-try-msg dsa-try-q"; q.setAttribute("data-hold-text", text); daliText(q, text); thread.appendChild(q);
  }
  /* Inline image creation: only PNG/JPEG/WebP data URLs from DALI One are shown (matches the site image policy). */
  function safeImage(u) {
    return typeof u === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : null;
  }
  function addImage(container, src) {
    var fig = document.createElement("figure"); fig.className = "dsa-try-image";
    var img = document.createElement("img");
    img.className = "dsa-try-image-img"; img.src = src; img.alt = "Image created by DALI One"; img.loading = "lazy"; img.decoding = "async";
    var dl = document.createElement("a");
    dl.className = "dsa-try-image-download"; dl.href = src; dl.setAttribute("download", "dali-one-image.png");
    dl.textContent = "Download Image";
    fig.appendChild(img); fig.appendChild(dl); container.appendChild(fig);
  }
  /* Read Aloud voice menu (owner request, 24 Dec 2026): Copy and Read Aloud sit under each DALI One answer.
     The voice list is easy to extend: add one entry here. Audio comes from DALI One at /api/read-aloud.
     Playback uses the Web Audio API because the site security policy allows fetched audio but not blob media,
     and the audio engine is unlocked inside the tap so iPhone Safari plays it. */
  var READ_ALOUD_VOICES = [
    { id: "albie", label: "Albie", tagline: "Playful Albert Einstein" },
    { id: "santa", label: "Santa Claus", tagline: "Classic jolly Santa" }
  ];
  var READ_ALOUD_URL = (typeof window.__DALI_READ_ALOUD_URL__ === "string" && window.__DALI_READ_ALOUD_URL__) || BASE + "/api/read-aloud";
  var raCtx = null, raActive = null, raMenu = null, raAudioCache = {};
  var RA_SVG_SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var RA_SVG_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var RA_SVG_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';
  var RA_SVG_LOAD = '<svg class="d1c-ra-spin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a9 9 0 109 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var RA_SVG_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V6a2 2 0 012-2h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function raGetCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!raCtx) { try { raCtx = new AC(); } catch (e) { return null; } }
    return raCtx;
  }
  function raUnlock() {
    var ctx = raGetCtx();
    if (!ctx) return null;
    try {
      if (ctx.state === "suspended" && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      var b = ctx.createBuffer(1, 1, 22050);
      var s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) {}
    return ctx;
  }
  function raStopActive() {
    var cur = raActive;
    raActive = null;
    if (cur) cur.stop();
  }
  function raFetch(text, voiceId, signal) {
    var key = voiceId + "\u0000" + text;
    if (raAudioCache[key]) return raAudioCache[key];
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 40000);
    var opts = { method: "POST", mode: "cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text, voiceId: voiceId }) };
    if (ctrl) opts.signal = ctrl.signal;
    if (signal && ctrl) {
      /* Stop cancels this playback's own requests; the cached promise is dropped so a later play refetches. */
      if (signal.aborted) ctrl.abort();
      else signal.addEventListener("abort", function () { ctrl.abort(); });
    }
    var p = fetch(READ_ALOUD_URL, opts).then(function (res) {
      clearTimeout(timer);
      var type = res.headers.get("Content-Type") || "";
      if (!res.ok || type.indexOf("audio/") !== 0) throw new Error("read aloud unavailable");
      return res.arrayBuffer();
    }, function (err) { clearTimeout(timer); throw err; });
    raAudioCache[key] = p;
    p.catch(function () { delete raAudioCache[key]; });
    return p;
  }
  function raDecode(ctx, buf) {
    return new Promise(function (resolve, reject) {
      try {
        var p = ctx.decodeAudioData(buf.slice(0), resolve, reject);
        if (p && p.then) p.then(resolve, reject);
      } catch (e) { reject(e); }
    });
  }
  function raSetButton(player, phase) {
    var btn = player.btn;
    player.phase = phase;
    btn.classList.toggle("is-playing", phase === "playing");
    btn.classList.toggle("is-loading", phase === "loading");
    var busy = phase === "playing" || phase === "loading";
    var label = phase === "loading" ? "Loading..." : phase === "playing" ? "Stop " + player.voiceLabel : phase === "error" ? "Try Again" : "Read Aloud";
    var icon = phase === "loading" ? RA_SVG_LOAD : phase === "playing" ? RA_SVG_STOP : RA_SVG_SPEAKER;
    btn.innerHTML = icon + '<span class="d1c-ra-label"></span>' + (busy ? "" : RA_SVG_CHEV);
    btn.querySelector(".d1c-ra-label").textContent = label;
    if (busy) { btn.removeAttribute("aria-haspopup"); btn.removeAttribute("aria-expanded"); }
    else { btn.setAttribute("aria-haspopup", "menu"); btn.setAttribute("aria-expanded", "false"); }
    btn.setAttribute("aria-label", phase === "playing" ? "Stop reading aloud" : phase === "loading" ? "Cancel loading audio" : "Read Aloud, choose a voice");
  }
  /* Sentence by sentence playback: chunk 0 is the first 1 or 2 sentences (about 90 to 180 characters) so the
     voice starts quickly; later chunks are about 250 to 400 characters, cut at sentence ends where possible. */
  function raSplitChunks(input) {
    var text = String(input).replace(/\s+/g, " ").trim();
    if (!text) return [];
    if (text.length <= 200) return [text];
    var sentences = (text.match(/[^.!?\u2026]+(?:[.!?\u2026]+["'\u201d\u2019)\]]*)?(?:\s+|$)/g) || [text]).map(function (x) { return x.trim(); }).filter(Boolean);
    var pieces = [];
    sentences.forEach(function (sentence) {
      if (sentence.length <= 400) { pieces.push(sentence); return; }
      var rest = sentence;
      while (rest.length > 400) {
        var slice = rest.slice(0, 400);
        var cut = Math.max(slice.lastIndexOf(", "), slice.lastIndexOf("; "), slice.lastIndexOf(": "));
        if (cut < 160) cut = slice.lastIndexOf(" ");
        if (cut < 80) cut = 399;
        pieces.push(rest.slice(0, cut + 1).trim());
        rest = rest.slice(cut + 1).trim();
      }
      if (rest) pieces.push(rest);
    });
    var chunks = [], cur = "";
    pieces.forEach(function (piece) {
      var limit = chunks.length === 0 ? 180 : 400;
      if (!cur) cur = piece;
      else if ((cur + " " + piece).length <= limit) cur = cur + " " + piece;
      else { chunks.push(cur); cur = piece; }
      if (chunks.length === 0 && cur.length >= 90) { chunks.push(cur); cur = ""; }
    });
    if (cur) {
      if (chunks.length > 1 && cur.length < 60 && (chunks[chunks.length - 1] + " " + cur).length <= 460) chunks[chunks.length - 1] += " " + cur;
      else chunks.push(cur);
    }
    return chunks;
  }
  function raMakePlayer(text) {
    var player = { text: text, btn: null, phase: "idle", voiceLabel: "", token: 0, source: null, sources: [], aborter: null };
    player.stop = function () {
      player.token++;
      if (player.aborter) { try { player.aborter.abort(); } catch (e) {} player.aborter = null; }
      var all = player.sources || [];
      player.sources = [];
      player.source = null;
      all.forEach(function (s) { try { s.onended = null; s.stop(); } catch (e) {} });
      raSetButton(player, "idle");
    };
    return player;
  }
  function raPlay(player, voice) {
    var ctx = raUnlock();
    raStopActive();
    player.stop();
    var myToken = ++player.token;
    player.voiceLabel = voice.label;
    raActive = player;
    raSetButton(player, "loading");
    var alive = function () { return player.token === myToken; };
    var fail = function () {
      if (!alive()) return;
      player.stop();
      if (raActive === player) raActive = null;
      raSetButton(player, "error");
      var t = player.token;
      setTimeout(function () { if (player.token === t) raSetButton(player, "idle"); }, 2600);
    };
    var chunks = raSplitChunks(player.text);
    if (!ctx || !chunks.length) { fail(); return; }
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    player.aborter = ctrl;
    var jobs = [], nextToFetch = 0, activeFetches = 0;
    function startFetch(i) {
      activeFetches++;
      var job = raFetch(chunks[i], voice.id, ctrl ? ctrl.signal : null).then(function (buf) { return raDecode(ctx, buf); });
      job.then(function () { activeFetches--; pump(); }, function () { activeFetches--; });
      jobs[i] = job;
    }
    function pump() {
      if (!alive()) return;
      while (nextToFetch < chunks.length && activeFetches < 2) { startFetch(nextToFetch); nextToFetch++; }
    }
    pump();
    var nextStart = 0, played = 0, total = chunks.length;
    function finishIfDone() {
      if (!alive() || played < total) return;
      player.sources = [];
      player.source = null;
      if (raActive === player) raActive = null;
      raSetButton(player, "idle");
    }
    function playFrom(i) {
      jobs[i].then(function (decoded) {
        if (!alive()) return;
        if (ctx.state === "suspended" && ctx.resume) { try { ctx.resume(); } catch (e) {} }
        var src = ctx.createBufferSource();
        src.buffer = decoded;
        src.connect(ctx.destination);
        var now = ctx.currentTime;
        var at = i === 0 ? now : Math.max(nextStart, now + 0.01);
        nextStart = at + decoded.duration;
        src.onended = function () { played++; finishIfDone(); };
        player.sources.push(src);
        player.source = src;
        src.start(at);
        if (i === 0) raSetButton(player, "playing");
        if (i + 1 < total) playFrom(i + 1);
      }, function () {
        if (!alive()) return;
        if (i === 0) { fail(); return; }
        /* A later chunk failed: end cleanly after what has already been scheduled. */
        total = i;
        finishIfDone();
      });
    }
    playFrom(0);
  }
  function raCloseMenu() {
    if (!raMenu) return;
    var owner = raMenu.owner;
    if (raMenu.node.parentNode) raMenu.node.parentNode.removeChild(raMenu.node);
    raMenu = null;
    if (owner) owner.setAttribute("aria-expanded", "false");
  }
  function raPlaceMenu(node, btn) {
    var r = btn.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var width = Math.min(248, vw - 16);
    node.style.width = width + "px";
    var h = node.offsetHeight || 132;
    var left = r.left;
    if (left + width > vw - 8) left = vw - 8 - width;
    if (left < 8) left = 8;
    var top = r.bottom + 6;
    if (top + h > vh - 8 && r.top - 6 - h > 8) top = r.top - 6 - h;
    node.style.left = Math.round(left) + "px";
    node.style.top = Math.round(top) + "px";
  }
  function raOpenMenu(player) {
    raCloseMenu();
    var node = document.createElement("div");
    node.className = "d1c-ra-menu";
    node.setAttribute("role", "menu");
    node.setAttribute("aria-label", "Choose A Read Aloud Voice");
    var title = document.createElement("p");
    title.className = "d1c-ra-menu-title";
    title.textContent = "Choose A Voice";
    node.appendChild(title);
    READ_ALOUD_VOICES.forEach(function (voice, i) {
      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "d1c-ra-option";
      opt.setAttribute("role", "menuitem");
      opt.setAttribute("data-voice", voice.id);
      var num = document.createElement("span"); num.className = "d1c-ra-num"; num.setAttribute("aria-hidden", "true"); num.textContent = String(i + 1);
      var txt = document.createElement("span"); txt.className = "d1c-ra-text";
      var lab = document.createElement("span"); lab.className = "d1c-ra-name"; lab.textContent = voice.label;
      var tag = document.createElement("span"); tag.className = "d1c-ra-tag"; tag.textContent = voice.tagline;
      txt.appendChild(lab); txt.appendChild(tag);
      var ico = document.createElement("span"); ico.className = "d1c-ra-opt-ico"; ico.innerHTML = RA_SVG_SPEAKER;
      opt.appendChild(num); opt.appendChild(txt); opt.appendChild(ico);
      opt.addEventListener("click", function (ev) {
        ev.stopPropagation();
        raCloseMenu();
        raPlay(player, voice);
      });
      node.appendChild(opt);
    });
    var sep = document.createElement("div"); sep.className = "d1c-ra-sep"; sep.setAttribute("role", "separator"); node.appendChild(sep);
    var dlTitle = document.createElement("p"); dlTitle.className = "d1c-ra-menu-title"; dlTitle.textContent = "Download Voice Note"; node.appendChild(dlTitle);
    var dlNote = document.createElement("p"); dlNote.className = "d1c-ra-dl-note"; dlNote.setAttribute("role", "status");
    READ_ALOUD_VOICES.forEach(function (voice) {
      var opt = document.createElement("button");
      opt.type = "button"; opt.className = "d1c-ra-option d1c-ra-dl";
      opt.setAttribute("role", "menuitem");
      opt.setAttribute("data-voice-download", voice.id);
      var num = document.createElement("span"); num.className = "d1c-ra-num"; num.setAttribute("aria-hidden", "true"); num.innerHTML = SVG_DL;
      var txt = document.createElement("span"); txt.className = "d1c-ra-text";
      var lab = document.createElement("span"); lab.className = "d1c-ra-name"; lab.textContent = voice.label + " MP3";
      var tag = document.createElement("span"); tag.className = "d1c-ra-tag"; tag.textContent = "Save or share as a voice note";
      txt.appendChild(lab); txt.appendChild(tag);
      opt.appendChild(num); opt.appendChild(txt);
      opt.addEventListener("click", function (ev) { ev.stopPropagation(); raDownloadVoiceNote(player, voice, dlNote); });
      node.appendChild(opt);
    });
    node.appendChild(dlNote);
    document.body.appendChild(node);
    raMenu = { node: node, owner: player.btn };
    player.btn.setAttribute("aria-expanded", "true");
    raPlaceMenu(node, player.btn);
    var first = node.querySelector(".d1c-ra-option");
    if (first && document.activeElement === player.btn && player.btn.matches && player.btn.matches(":focus-visible")) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }
  document.addEventListener("pointerdown", function (ev) {
    if (!raMenu) return;
    if (raMenu.node.contains(ev.target) || (raMenu.owner && raMenu.owner.contains(ev.target))) return;
    raCloseMenu();
  }, true);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && raMenu) { ev.stopPropagation(); ev.preventDefault(); var o = raMenu.owner; raCloseMenu(); if (o) o.focus({ preventScroll: true }); }
  }, true);
  window.addEventListener("resize", function () { if (raMenu) raPlaceMenu(raMenu.node, raMenu.owner); });
  window.addEventListener("scroll", function () { if (raMenu) raPlaceMenu(raMenu.node, raMenu.owner); }, true);

  function addAnswerActions(container, text) {
    var bar = document.createElement("div");
    bar.className = "d1c-answer-actions";
    var copy = document.createElement("button");
    copy.type = "button";
    copy.className = "d1c-copy-btn";
    copy.setAttribute("aria-label", "Copy answer");
    function copyLabel(t) { copy.innerHTML = RA_SVG_COPY + "<span></span>"; copy.querySelector("span").textContent = t; }
    copyLabel("Copy");
    copy.addEventListener("click", function () {
      var done = function () { copyLabel("Copied"); setTimeout(function () { copyLabel("Copy"); }, 1500); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      } catch (e) {}
    });
    bar.appendChild(copy);
    if (String(text).trim()) {
      var player = raMakePlayer(String(text).trim());
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "d1c-ra-btn";
      player.btn = btn;
      raSetButton(player, "idle");
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (player.phase === "playing" || player.phase === "loading") {
          if (raActive === player) raStopActive(); else player.stop();
          raCloseMenu();
          return;
        }
        if (raMenu && raMenu.owner === btn) { raCloseMenu(); return; }
        raOpenMenu(player);
      });
      bar.appendChild(btn);
    }
    container.appendChild(bar);
  }


  /* DW-90 Post-Answer Toolkit (24 December 2026): Copy, Read Aloud, 3-AI Verdict, More (Rewrite, Devil's Advocate,
     Turn Into Checklist, Download PDF, Share, Regenerate) and Smart Follow-Up chips under the latest answer. */
  var ACTION_URL = (typeof window.__DALI_ANSWER_ACTION_URL__ === "string" && window.__DALI_ANSWER_ACTION_URL__) || BASE + "/api/answer-action";
  var answerRecords = [];
  var SVG_SCALE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v18M5 7h14M7 7l-3 6a3 3 0 006 0L7 7zM17 7l-3 6a3 3 0 006 0l-3-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_MORE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>';
  var SVG_X = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var SVG_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill="currentColor"/></svg>';
  var SVG_DL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function actionPost(body) {
    return fetch(ACTION_URL, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j && j.error ? String(j.error) : "DALI One could not complete that just now.");
        return j || {};
      });
    });
  }
  var toastTimer = 0;
  function showToast(msg) {
    var t = document.getElementById("d1c-toast");
    if (!t) { t = el("div", "d1c-toast"); t.id = "d1c-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 1900);
  }
  function copyPlain(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = el("a");
    a.href = url; a.download = name; a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 4000);
  }

  /* Download Voice Note: same Read Aloud audio, saved as dali-one-voice-note.mp3 for WhatsApp or iMessage. */
  function raDownloadVoiceNote(player, voice, note) {
    note.textContent = "Preparing " + voice.label + " voice note...";
    raFetch(player.text, voice.id).then(function (buf) {
      saveBlob(new Blob([buf.slice(0)], { type: "audio/mpeg" }), "dali-one-voice-note.mp3");
      note.textContent = voice.label + " voice note downloaded";
      setTimeout(function () { raCloseMenu(); }, 1400);
    }).catch(function () {
      note.textContent = "Voice note is unavailable right now. Please try again.";
    });
  }

  /* Minimal dependency-free PDF writer for Download PDF (Helvetica, A4). */
  function pdfClean(s) {
    var map = { "\u2018": "'", "\u2019": "'", "\u201C": '"', "\u201D": '"', "\u2013": "-", "\u2014": "-", "\u2026": "...", "\u2022": "-", "\u00A0": " " };
    var out = "";
    String(s).replace(/[*_`]/g, "").split("").forEach(function (ch) {
      if (map[ch] != null) { out += map[ch]; return; }
      var c = ch.charCodeAt(0);
      if (c >= 32 && c <= 126) out += ch;
      else if (c >= 160 && c <= 255) out += ch;
    });
    return out;
  }
  function pdfEsc(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i), c = s.charCodeAt(i);
      if (ch === "(" || ch === ")" || ch === "\\") out += "\\" + ch;
      else if (c > 126) out += "\\" + c.toString(8);
      else out += ch;
    }
    return out;
  }
  function pdfWrap(text, maxChars) {
    var lines = [];
    String(text).split("\n").forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(""); return; }
      var cur = "";
      words.forEach(function (w) {
        while (w.length > maxChars) { if (cur) { lines.push(cur); cur = ""; } lines.push(w.slice(0, maxChars)); w = w.slice(maxChars); }
        var cand = cur ? cur + " " + w : w;
        if (cand.length <= maxChars) cur = cand; else { if (cur) lines.push(cur); cur = w; }
      });
      if (cur) lines.push(cur);
    });
    return lines;
  }
  function buildAnswerPdf(question, answer) {
    var W = 595.28, H = 841.89, MX = 56;
    var pages = [], content = "", y = 0;
    function header() {
      content = "";
      var stops = [[0.12, 0.29, 1], [0, 0.56, 0.84], [0.77, 0.12, 0.56], [0.72, 0.45, 0.04]];
      stops.forEach(function (c, i) { content += c.join(" ") + " rg " + (i * W / 4).toFixed(2) + " " + (H - 10).toFixed(2) + " " + (W / 4 + 0.5).toFixed(2) + " 10 re f\n"; });
      content += "0.1 0.18 0.6 rg BT /F2 10 Tf " + MX + " " + (H - 36) + " Td (DALI ONE) Tj ET\n";
      content += "0.42 0.45 0.6 rg BT /F1 9 Tf " + (W - MX - 110) + " " + (H - 36) + " Td (Answer from DALI One) Tj ET\n";
      content += "0.85 0.87 0.94 RG 0.6 w " + MX + " " + (H - 44) + " m " + (W - MX) + " " + (H - 44) + " l S\n";
      y = H - 68;
    }
    function footer() {
      content += "0.5 0.53 0.66 rg BT /F1 8.5 Tf " + MX + " 32 Td (Created with DALI One by DALI AI Systems) Tj ET\n";
      content += "BT /F1 8.5 Tf " + (W - MX - 40) + " 32 Td (Page " + (pages.length + 1) + ") Tj ET\n";
    }
    function line(text, size, bold, indent, colour) {
      var lh = size * 1.4;
      if (y - lh < 60) { footer(); pages.push(content); header(); }
      y -= lh;
      if (!text) return;
      content += colour + " rg BT " + (bold ? "/F2" : "/F1") + " " + size + " Tf " + (MX + indent) + " " + y.toFixed(2) + " Td (" + pdfEsc(text) + ") Tj ET\n";
    }
    header();
    if (question) {
      pdfWrap(pdfClean(question), 78).forEach(function (l) { line(l, 11.5, true, 10, "0.1 0.12 0.25"); });
      y -= 10;
      content += "0.85 0.87 0.94 RG 0.6 w " + MX + " " + y.toFixed(2) + " m " + (W - MX) + " " + y.toFixed(2) + " l S\n";
      y -= 6;
    }
    String(answer).replace(/\r/g, "").split("\n").forEach(function (raw) {
      if (/^\s*```/.test(raw)) return;
      var t = raw.trim();
      if (!t) { y -= 6; return; }
      var h = /^(#{1,6})\s+(.*)$/.exec(t);
      if (h) { y -= 6; pdfWrap(pdfClean(h[2]), 70).forEach(function (l) { line(l, h[1].length <= 2 ? 14 : 12.5, true, 0, "0.1 0.18 0.6"); }); return; }
      var li = /^(?:[-*+\u2022]|(\d+)[.)])\s+(.*)$/.exec(t);
      if (li) {
        pdfWrap(pdfClean(li[2]), 82).forEach(function (l, i) { line((i === 0 ? (li[1] ? li[1] + ". " : "- ") : "   ") + l, 11, false, 8, "0.07 0.09 0.18"); });
        return;
      }
      pdfWrap(pdfClean(t.replace(/^>\s?/, "")), 88).forEach(function (l) { line(l, 11, false, 0, "0.07 0.09 0.18"); });
    });
    footer(); pages.push(content);
    var objs = [];
    var ids = pages.map(function (_, i) { return 5 + i; });
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objs[2] = "<< /Type /Pages /Kids [" + ids.map(function (id) { return id + " 0 R"; }).join(" ") + "] /Count " + pages.length + " >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
    objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
    pages.forEach(function (p, i) {
      var cid = 5 + pages.length + i;
      objs[ids[i]] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + cid + " 0 R >>";
      objs[cid] = "<< /Length " + p.length + " >>\nstream\n" + p + "endstream";
    });
    var pdf = "%PDF-1.4\n";
    var offsets = [];
    for (var i = 1; i < objs.length; i++) { offsets[i] = pdf.length; pdf += i + " 0 obj\n" + objs[i] + "\nendobj\n"; }
    var xref = pdf.length;
    pdf += "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
    for (var k = 1; k < objs.length; k++) pdf += ("0000000000" + offsets[k]).slice(-10) + " 00000 n \n";
    pdf += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
    var bytes = new Uint8Array(pdf.length);
    for (var b = 0; b < pdf.length; b++) bytes[b] = pdf.charCodeAt(b) & 255;
    return new Blob([bytes], { type: "application/pdf" });
  }

  function fallbackFollowUps(prompt) {
    var t = String(prompt || "").replace(/[?.!]+$/, "").trim();
    var words = t.split(/\s+/);
    var topic = (words.length > 9 ? words.slice(0, 9).join(" ") + "..." : t) || "this";
    if (/\b(code|typescript|javascript|python|function|script|program|api|bug|sql|react)\b/i.test(t)) return ["Can you add tests for this?", "How would I make this faster?", "Explain this code step by step"];
    if (/\b(trip|travel|holiday|itinerary|flight|hotel|visit)\b/i.test(t)) return ["What should I pack for this trip?", "Where should I eat along the way?", "Can you make this plan cheaper?"];
    if (/\b(email|letter|message|reply|follow up)\b/i.test(t)) return ["Can you make it warmer and friendlier?", "Write a shorter version I can send as a text", "What subject line would work best?"];
    return ["Can you explain " + topic.charAt(0).toLowerCase() + topic.slice(1) + " in simpler terms?", "What are the most important next steps?", "Give me a quick example"];
  }

  function submitPrompt(text) {
    if (busy || leftNow() <= 0) { if (leftNow() <= 0) lock(); return; }
    input.value = text;
    if (form.requestSubmit) form.requestSubmit(); else run.click();
  }

  function cardShell(cls, titleHtml, onClose, testid) {
    var card = el("div", "d1c-card " + cls);
    card.setAttribute("data-testid", testid);
    card.setAttribute("aria-live", "polite");
    var head = el("div", "d1c-card-head");
    var title = el("span", "d1c-card-title");
    title.innerHTML = titleHtml;
    var close = el("button", "d1c-card-close");
    close.type = "button"; close.innerHTML = SVG_X; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", onClose);
    head.appendChild(title); head.appendChild(close);
    card.appendChild(head);
    return { card: card, title: title };
  }
  function loadingLine(text) {
    var p = el("p", "d1c-card-loading");
    p.innerHTML = RA_SVG_LOAD;
    p.appendChild(el("span", "", text));
    return p;
  }

  function renderVerdict(rec) {
    if (rec.verdictNode) { rec.verdictNode.parentNode && rec.verdictNode.parentNode.removeChild(rec.verdictNode); rec.verdictNode = null; }
    var v = rec.verdict;
    rec.verdictBtn.classList.toggle("is-on", Boolean(v));
    if (!v) return;
    var s = cardShell("d1c-verdict", SVG_SCALE + "<span>3-AI Verdict</span>", function () { rec.verdict = null; renderVerdict(rec); }, "verdict-card");
    if (v.status === "loading") {
      s.card.appendChild(loadingLine("Grok, GPT and Gemini are judging this answer"));
      var pills = el("div", "d1c-engines");
      ["xAI Grok", "OpenAI GPT", "Google Gemini"].forEach(function (n) { pills.appendChild(el("span", "d1c-engine-pill", n)); });
      s.card.appendChild(pills);
    } else if (v.status === "error") {
      s.card.appendChild(el("p", "d1c-card-error", v.error));
    } else {
      var r = v.result || {};
      var score = Math.round(Number(r.agreement) || 0);
      var badge = el("span", "d1c-score " + (score >= 80 ? "is-high" : score >= 60 ? "is-mid" : "is-low"), score + "% Agreement");
      badge.setAttribute("data-testid", "verdict-score");
      s.title.appendChild(badge);
      var ep = el("div", "d1c-engines");
      (r.engines || []).forEach(function (e) {
        var pill = el("span", "d1c-engine-pill", String(e.engine) + " ");
        pill.appendChild(el("b", "", String(e.score)));
        ep.appendChild(pill);
      });
      s.card.appendChild(ep);
      if (r.agrees && r.agrees.length) {
        var sec = el("div", "d1c-v-sec");
        sec.appendChild(el("p", "d1c-v-label", "What The Engines Agree On"));
        var ul = el("ul", "d1c-v-list");
        r.agrees.forEach(function (t) { ul.appendChild(el("li", "", t)); });
        sec.appendChild(ul); s.card.appendChild(sec);
      }
      var sec2 = el("div", "d1c-v-sec");
      sec2.appendChild(el("p", "d1c-v-label", "Blind Spots And Sharper Ideas"));
      if (r.blindSpots && r.blindSpots.length) {
        var ul2 = el("ul", "d1c-v-list d1c-v-spots");
        r.blindSpots.forEach(function (b) {
          var li = el("li", "", String(b.text) + " ");
          li.appendChild(el("span", "d1c-v-by", String(b.engine || "")));
          ul2.appendChild(li);
        });
        sec2.appendChild(ul2);
      } else sec2.appendChild(el("p", "d1c-v-none", "No engine found a meaningful blind spot in this answer."));
      s.card.appendChild(sec2);
    }
    rec.verdictNode = s.card;
    rec.block.appendChild(s.card);
  }

  function renderCritique(rec) {
    if (rec.critiqueNode) { rec.critiqueNode.parentNode && rec.critiqueNode.parentNode.removeChild(rec.critiqueNode); rec.critiqueNode = null; }
    var c = rec.critique;
    if (!c) return;
    var s = cardShell("d1c-devil", '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4l11 11M20 4L9 15M14 16l4 4M10 16l-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' + "<span>Devil's Advocate</span>", function () { rec.critique = null; renderCritique(rec); }, "devils-advocate-card");
    if (c.status === "loading") s.card.appendChild(loadingLine("Stress-testing this answer for risks and weak spots"));
    else if (c.status === "error") s.card.appendChild(el("p", "d1c-card-error", c.error));
    else { var body = el("div", "d1c-card-body"); renderReply(body, c.reply || ""); s.card.appendChild(body); }
    rec.critiqueNode = s.card;
    rec.block.appendChild(s.card);
  }

  function renderChecklist(rec) {
    if (rec.checklistNode) { rec.checklistNode.parentNode && rec.checklistNode.parentNode.removeChild(rec.checklistNode); rec.checklistNode = null; }
    var c = rec.checklist;
    if (!c) return;
    var s = cardShell("d1c-checklist", '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6l2 2 3-3M4 12l2 2 3-3M4 18l2 2 3-3M12 7h8M12 13h8M12 19h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' + "<span>Checklist</span>", function () { rec.checklist = null; renderChecklist(rec); }, "checklist-card");
    if (c.status === "loading") s.card.appendChild(loadingLine("Turning this answer into a tick-off checklist"));
    else if (c.status === "error") s.card.appendChild(el("p", "d1c-card-error", c.error));
    else {
      var items = c.items || [];
      var done = (c.checked || []).filter(Boolean).length;
      var counter = el("span", "d1c-counter", done + " of " + items.length + " done");
      counter.setAttribute("data-testid", "checklist-counter");
      s.title.appendChild(counter);
      var prog = el("div", "d1c-progress"); prog.setAttribute("aria-hidden", "true");
      var fill = el("span"); fill.style.width = Math.round(done / Math.max(1, items.length) * 100) + "%";
      prog.appendChild(fill); s.card.appendChild(prog);
      var ul = el("ul", "d1c-check-list");
      items.forEach(function (item, i) {
        var li = el("li");
        var on = Boolean(c.checked && c.checked[i]);
        var lab = el("label", "d1c-check" + (on ? " is-done" : ""));
        var inp = el("input"); inp.type = "checkbox"; inp.checked = on;
        inp.addEventListener("change", function () {
          c.checked = items.map(function (_, k) { return Boolean(c.checked && c.checked[k]); });
          c.checked[i] = !c.checked[i];
          renderChecklist(rec);
        });
        var box = el("span", "d1c-check-box"); box.setAttribute("aria-hidden", "true"); if (on) box.innerHTML = SVG_CHECK;
        lab.appendChild(inp); lab.appendChild(box); lab.appendChild(el("span", "d1c-check-text", item));
        li.appendChild(lab); ul.appendChild(li);
      });
      s.card.appendChild(ul);
    }
    rec.checklistNode = s.card;
    rec.block.appendChild(s.card);
  }

  function renderFollowUps(rec) {
    if (rec.followNode) { rec.followNode.parentNode && rec.followNode.parentNode.removeChild(rec.followNode); rec.followNode = null; }
    var latest = answerRecords[answerRecords.length - 1] === rec;
    if (!latest || (!rec.followUps && !rec.followLoading)) return;
    var wrap = el("div", "d1c-follow");
    wrap.setAttribute("data-testid", "smart-follow-ups");
    var t = el("p", "d1c-follow-title"); t.innerHTML = SVG_SPARK; t.appendChild(el("span", "", "Keep Exploring"));
    wrap.appendChild(t);
    var chips = el("div", "d1c-follow-chips");
    if (rec.followLoading && !(rec.followUps && rec.followUps.length)) {
      chips.appendChild(el("span", "d1c-chip d1c-chip-skel")); chips.appendChild(el("span", "d1c-chip d1c-chip-skel"));
    } else {
      (rec.followUps || []).forEach(function (q) {
        var b = el("button", "d1c-chip", q); b.type = "button";
        b.addEventListener("click", function () { submitPrompt(q); });
        chips.appendChild(b);
      });
    }
    wrap.appendChild(chips);
    rec.followNode = wrap;
    rec.block.appendChild(wrap);
  }
  function refreshFollowUps() { answerRecords.forEach(renderFollowUps); }

  function loadFollowUps(rec) {
    rec.followLoading = true;
    refreshFollowUps();
    actionPost({ action: "followups", prompt: rec.question, answer: rec.answer }).then(function (d) {
      rec.followUps = Array.isArray(d.followUps) && d.followUps.length >= 2 ? d.followUps.slice(0, 3) : fallbackFollowUps(rec.question);
    }).catch(function () {
      rec.followUps = fallbackFollowUps(rec.question);
    }).then(function () { rec.followLoading = false; refreshFollowUps(); });
  }

  function addRewriteTurn(label, question, answer, style) {
    if (busy) return;
    busy = true;
    statusText.textContent = "DALI One is rewriting";
    status.hidden = false;
    addQuestion(label);
    toBottom();
    var gen = chatGen;
    actionPost({ action: "rewrite", prompt: question, answer: answer, style: style }).then(function (d) {
      if (gen !== chatGen) return;
      addToolkitAnswer(String(d.reply || ""), question, null);
    }, function (e) {
      if (gen !== chatGen) return;
      addAnswer(e && e.message ? e.message : "Rewrite is unavailable right now. Please try again shortly.", null);
      busy = false; status.hidden = true; refresh(); toBottom();
    });
  }

  var moreMenu = null;
  function closeMoreMenu() {
    if (!moreMenu) return;
    if (moreMenu.node.parentNode) moreMenu.node.parentNode.removeChild(moreMenu.node);
    moreMenu.owner.setAttribute("aria-expanded", "false");
    moreMenu = null;
  }
  function placeMoreMenu(node, btn) {
    var r = btn.getBoundingClientRect();
    var bar = btn.parentNode.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var width = Math.min(264, vw - 16);
    node.style.width = width + "px";
    node.style.maxHeight = "";
    var h = Math.max(node.scrollHeight, node.offsetHeight) || 460;
    var left = r.right - width;
    if (left + width > vw - 8) left = vw - 8 - width;
    if (left < 8) left = 8;
    var anchorTop = Math.min(r.top, bar.top);
    var spaceAbove = anchorTop - 14;
    var spaceBelow = vh - 8 - (r.bottom + 6);
    var top, maxH;
    if (h <= spaceAbove || spaceAbove >= spaceBelow) { maxH = Math.max(160, Math.min(h, spaceAbove)); top = anchorTop - 6 - maxH; }
    else { maxH = Math.max(160, Math.min(h, spaceBelow)); top = r.bottom + 6; }
    if (top < 8) top = 8;
    node.style.maxHeight = Math.round(maxH) + "px";
    node.style.left = Math.round(left) + "px";
    node.style.top = Math.round(top) + "px";
  }
  function menuItem(label, fn, cls) {
    var b = el("button", "d1c-more-item" + (cls ? " " + cls : ""), label);
    b.type = "button"; b.setAttribute("role", "menuitem");
    b.addEventListener("click", function (ev) { ev.stopPropagation(); closeMoreMenu(); fn(); });
    return b;
  }
  function openMoreMenu(rec) {
    closeMoreMenu();
    raCloseMenu();
    var node = el("div", "d1c-more-menu");
    node.setAttribute("role", "menu");
    node.setAttribute("aria-label", "More Answer Actions");
    node.setAttribute("data-testid", "answer-more-menu");
    node.appendChild(el("p", "d1c-more-title", "Rewrite"));
    [["shorter", "Shorter"], ["simpler", "Simpler"], ["deeper", "Deeper"], ["email", "Turn into Email"], ["social", "Turn into Social Post"]].forEach(function (o) {
      node.appendChild(menuItem(o[1], function () {
        var label = "Rewrite: " + o[1];
        addRewriteTurn(label, rec.question, rec.answer, o[0]);
      }));
    });
    node.appendChild(el("div", "d1c-more-sep"));
    node.appendChild(el("p", "d1c-more-title", "AI Power Tools"));
    node.appendChild(menuItem("Devil's Advocate", function () {
      if (rec.critique && rec.critique.status === "done") { rec.critique = null; renderCritique(rec); return; }
      rec.critique = { status: "loading" }; renderCritique(rec);
      actionPost({ action: "devils_advocate", prompt: rec.question, answer: rec.answer }).then(function (d) {
        rec.critique = { status: "done", reply: String(d.reply || "") };
      }).catch(function (e) { rec.critique = { status: "error", error: e.message }; }).then(function () { renderCritique(rec); });
    }));
    node.appendChild(menuItem("Turn Into Checklist", function () {
      if (rec.checklist && rec.checklist.status === "done") { rec.checklist = null; renderChecklist(rec); return; }
      rec.checklist = { status: "loading" }; renderChecklist(rec);
      actionPost({ action: "checklist", prompt: rec.question, answer: rec.answer }).then(function (d) {
        var items = Array.isArray(d.items) ? d.items : [];
        rec.checklist = { status: "done", items: items, checked: items.map(function () { return false; }) };
      }).catch(function (e) { rec.checklist = { status: "error", error: e.message }; }).then(function () { renderChecklist(rec); });
    }));
    node.appendChild(el("div", "d1c-more-sep"));
    node.appendChild(el("p", "d1c-more-title", "Export / Share"));
    node.appendChild(menuItem("Download PDF", function () {
      try { saveBlob(buildAnswerPdf(rec.question, rec.answer), "dali-one-answer.pdf"); showToast("PDF Downloaded"); }
      catch (e) { showToast("PDF could not be created"); }
    }));
    node.appendChild(menuItem("Share", function () {
      var text = rec.answer.trim();
      if (navigator.share) {
        navigator.share({ title: "DALI One", text: text }).then(function () { showToast("Shared"); }, function (e) {
          if (e && e.name === "AbortError") return;
          copyPlain(text).then(function (ok) { showToast(ok ? "Copied" : "Share is unavailable"); });
        });
        return;
      }
      copyPlain(text).then(function (ok) { showToast(ok ? "Copied" : "Share is unavailable"); });
    }));
    node.appendChild(el("div", "d1c-more-sep"));
    node.appendChild(menuItem("Regenerate", function () { submitPrompt(rec.question); }));
    document.body.appendChild(node);
    moreMenu = { node: node, owner: rec.moreBtn };
    rec.moreBtn.setAttribute("aria-expanded", "true");
    placeMoreMenu(node, rec.moreBtn);
  }
  document.addEventListener("pointerdown", function (ev) {
    if (!moreMenu) return;
    if (moreMenu.node.contains(ev.target) || moreMenu.owner.contains(ev.target)) return;
    closeMoreMenu();
  }, true);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && moreMenu) { ev.stopPropagation(); ev.preventDefault(); var o = moreMenu.owner; closeMoreMenu(); o.focus({ preventScroll: true }); }
  }, true);
  window.addEventListener("resize", function () { if (moreMenu) placeMoreMenu(moreMenu.node, moreMenu.owner); });
  window.addEventListener("scroll", function () { if (moreMenu) placeMoreMenu(moreMenu.node, moreMenu.owner); }, true);

  function addToolkit(container, text, question) {
    var block = el("div", "d1c-toolkit");
    var bar = el("div", "d1c-answer-actions d1c-bar");
    bar.setAttribute("data-testid", "answer-actions");
    var copy = el("button", "d1c-copy-btn");
    copy.type = "button"; copy.setAttribute("aria-label", "Copy answer");
    function copyLabel(t) { copy.innerHTML = RA_SVG_COPY + "<span></span>"; copy.querySelector("span").textContent = t; }
    copyLabel("Copy");
    copy.addEventListener("click", function () {
      copyPlain(text).then(function () { copyLabel("Copied"); setTimeout(function () { copyLabel("Copy"); }, 1500); });
    });
    bar.appendChild(copy);
    var player = raMakePlayer(String(text).trim());
    var rb = el("button", "d1c-ra-btn");
    rb.type = "button"; player.btn = rb; raSetButton(player, "idle");
    rb.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (player.phase === "playing" || player.phase === "loading") { if (raActive === player) raStopActive(); else player.stop(); raCloseMenu(); return; }
      if (raMenu && raMenu.owner === rb) { raCloseMenu(); return; }
      closeMoreMenu();
      raOpenMenu(player);
    });
    bar.appendChild(rb);
    var rec = { question: question || "", answer: String(text), block: block, verdict: null, critique: null, checklist: null };
    var vb = el("button", "d1c-pill-btn");
    vb.type = "button"; vb.innerHTML = SVG_SCALE + "<span>3-AI Verdict</span>";
    vb.setAttribute("data-testid", "verdict-btn");
    rec.verdictBtn = vb;
    vb.addEventListener("click", function () {
      if (rec.verdict && rec.verdict.status === "loading") return;
      if (rec.verdict && rec.verdict.status === "done") { rec.verdict = null; renderVerdict(rec); return; }
      rec.verdict = { status: "loading" }; renderVerdict(rec);
      actionPost({ action: "verdict", prompt: rec.question, answer: rec.answer }).then(function (d) {
        rec.verdict = { status: "done", result: d };
      }).catch(function (e) { rec.verdict = { status: "error", error: e.message }; }).then(function () { renderVerdict(rec); });
    });
    bar.appendChild(vb);
    var mb = el("button", "d1c-pill-btn");
    mb.type = "button"; mb.innerHTML = SVG_MORE + "<span>More</span>" + RA_SVG_CHEV;
    mb.setAttribute("aria-haspopup", "menu"); mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-label", "More answer actions");
    mb.setAttribute("data-testid", "answer-more-btn");
    rec.moreBtn = mb;
    mb.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (moreMenu && moreMenu.owner === mb) { closeMoreMenu(); return; }
      openMoreMenu(rec);
    });
    bar.appendChild(mb);
    block.appendChild(bar);
    container.appendChild(block);
    answerRecords.push(rec);
    refreshFollowUps();
    loadFollowUps(rec);
    return rec;
  }

  /* Word by word answer reveal, the same as Ask Albie (owner request, 26 Dec 2026).
     Streamed pieces are held back while the three dots show, then the finished answer is rendered as
     clean Markdown and revealed one word at a time, so no raw Markdown symbols flash. Every timer
     belongs to one conversation generation, so New Chat cancels a pending reveal cleanly. */
  var WORD_MS = 28;
  var REVEAL_MAX_MS = 4500;
  var chatGen = 0, revealTimers = [], activeReveal = null;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function motionReduced() { return !!(reduceMotion && reduceMotion.matches); }
  function later(fn, ms) {
    var gen = chatGen;
    var id = setTimeout(function () {
      revealTimers = revealTimers.filter(function (x) { return x !== id; });
      if (gen !== chatGen) return;
      fn();
    }, ms);
    revealTimers.push(id);
    return id;
  }
  function finishActiveReveal() {
    if (activeReveal) { var f = activeReveal; activeReveal = null; f(); }
  }
  function cancelReveals() {
    chatGen++;
    revealTimers.forEach(function (id) { clearTimeout(id); });
    revealTimers = [];
    finishActiveReveal();
  }
  function revealWords(a, done) {
    finishActiveReveal();
    var finished = false;
    var words = [];
    function restore() {
      words.forEach(function (span) {
        var parent = span.parentNode;
        if (!parent) return;
        parent.replaceChild(document.createTextNode(span.textContent), span);
        parent.normalize();
      });
      a.classList.remove("is-revealing");
    }
    function complete() {
      if (finished) return;
      finished = true;
      if (activeReveal === complete) activeReveal = null;
      restore();
      if (done) done();
    }
    if (!a || !a.parentNode || motionReduced()) { if (done) done(); return; }
    var nodes = [], walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, null), n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      var pe = n.parentNode;
      if (pe && pe.closest && pe.closest("button, .dsa-try-badges, .d1c-answer-actions, .d1c-code-head, .dsa-try-image, .d1c-follow")) continue;
      nodes.push(n);
    }
    nodes.forEach(function (node) {
      var parts = node.nodeValue.match(/\s*\S+\s*/g) || [node.nodeValue];
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        var span = el("span", "d1c-w");
        span.textContent = part;
        frag.appendChild(span);
        words.push(span);
      });
      node.parentNode.replaceChild(frag, node);
    });
    if (!words.length) { if (done) done(); return; }
    activeReveal = complete;
    a.classList.add("is-revealing");
    status.hidden = true; /* the answer is arriving now, so the thinking dots step aside */
    var step = WORD_MS;
    if (words.length * step > REVEAL_MAX_MS) step = Math.max(10, Math.floor(REVEAL_MAX_MS / words.length));
    var i = 0;
    function tick() {
      if (!a.parentNode) { complete(); return; }
      var stick = nearBottom();
      words[i].classList.add("is-shown");
      i++;
      if (stick) toBottom();
      if (i < words.length) later(tick, step);
      else later(complete, 120);
    }
    later(tick, Math.min(step, 16));
  }

  function addToolkitAnswer(text, question, data) {
    var a = el("div", "dsa-try-msg dsa-try-a");
    if (data) {
      var row = el("div", "dsa-try-badges");
      badges(data, "SMART").forEach(function (b) { var s = el("span", "dsa-try-badge" + (b[1] ? " dsa-try-badge-consensus" : "")); s.textContent = b[0]; row.appendChild(s); });
      a.appendChild(row);
    }
    renderReply(a, text);
    a.setAttribute("data-hold-answer", String(text)); a.setAttribute("data-hold-question", question || "");
    addToolkit(a, text, question);
    thread.appendChild(a);
    if (chatOpen) toBottom();
    revealWords(a, function () { busy = false; status.hidden = true; refresh(); if (used() < MAX) run.disabled = false; });
  }

  var lastQuestion = "";
  function addAnswer(text, data, sentMode, imageSrc, reveal, done) {
    var a = document.createElement("div"); a.className = "dsa-try-msg dsa-try-a";
    if (data) {
      var row = document.createElement("div"); row.className = "dsa-try-badges";
      badges(data, sentMode).forEach(function (b) { var s = document.createElement("span"); s.className = "dsa-try-badge" + (b[1] ? " dsa-try-badge-consensus" : ""); s.textContent = b[0]; row.appendChild(s); });
      a.appendChild(row);
    }
    renderReply(a, text);
    a.setAttribute("data-hold-answer", String(text)); a.setAttribute("data-hold-question", lastQuestion || "");
    if (imageSrc) addImage(a, imageSrc);
    var isRealAnswer = Boolean(data) && Boolean(String(text).trim()) && !(imageSrc && /^Here is your image/.test(String(text)));
    if (isRealAnswer && lastQuestion) {
      addToolkit(a, String(text), lastQuestion);
    } else {
      addAnswerActions(a, text);
    }
    thread.appendChild(a);
    if (chatOpen) toBottom();
    else { try { a.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {} }
    if (reveal) revealWords(a, done);
    else if (done) done();
  }

  function post(path, body, withCreds) {
    var opts = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
    if (withCreds) opts.credentials = "include";
    return fetch(BASE + path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, ok: r.ok, data: j || {} }; });
    });
  }
  /* Reads a streamed DALI One answer (server-sent events). Plain JSON replies (images, limits, errors,
     older servers) are returned in the same shape as post(), so the existing handling still applies. */
  function readStream(r, onText) {
    var type = r.headers.get("Content-Type") || "";
    if (type.indexOf("text/event-stream") !== 0 || !r.body || !r.body.getReader) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, ok: r.ok, data: j || {} }; });
    }
    var reader = r.body.getReader();
    var decoder = typeof TextDecoder === "function" ? new TextDecoder() : null;
    var buf = "", text = "", done = null, error = null;
    function handle(raw) {
      var event = "message", dataLines = [];
      raw.split("\n").forEach(function (line) {
        if (line.indexOf("event:") === 0) event = line.slice(6).trim();
        else if (line.indexOf("data:") === 0) dataLines.push(line.slice(5).replace(/^ /, ""));
      });
      if (!dataLines.length) return;
      var payload;
      try { payload = JSON.parse(dataLines.join("\n")); } catch (e) { return; }
      if (event === "delta" && typeof payload.text === "string") { text += payload.text; onText(text); }
      else if (event === "replace" && typeof payload.text === "string") { text = payload.text; onText(text); }
      else if (event === "done") done = payload;
      else if (event === "error") error = payload.error || "DALI One is temporarily unavailable. Please try again shortly.";
    }
    function step() {
      return reader.read().then(function (res) {
        if (res.value && decoder) buf += decoder.decode(res.value, { stream: true });
        buf = buf.replace(/\r\n/g, "\n");
        var idx;
        while ((idx = buf.indexOf("\n\n")) !== -1) { handle(buf.slice(0, idx)); buf = buf.slice(idx + 2); }
        if (!res.done) return step();
        if (buf.trim()) handle(buf);
        if (done) return { status: 200, ok: true, data: done };
        if (!error && text.trim()) return { status: 200, ok: true, data: { reply: text } };
        return { status: 503, ok: false, data: { error: error || "DALI One is temporarily unavailable. Please try again shortly." } };
      });
    }
    return step();
  }

  /* Automatic image requests (26 Dec 2026): mirrors the DALI One server check so the status can say
     "DALI One is creating your image" straight away when a visitor asks for a picture without
     switching Image Generator on. The server makes the final decision. */
  var D1_VISUAL = "(?:images?|pictures?|photos?|photographs?|pics?|logos?|posters?|artwork|art work|illustrations?|drawings?|paintings?|wallpapers?|icons?|graphics?|cartoons?|portraits?|self-portraits?|sketch(?:es)?|avatars?|profile pictures?|banners?|mock-?ups?|renders?|renderings?|visuals?|visuali[sz]ations?|stickers?|memes?|thumbnails?|flyers?|fliers?|leaflets?|cover art|album covers?|book covers?|covers? for|magazine covers?|social media (?:graphics?|posts?|images?)|instagram (?:posts?|graphics?)|ad creatives?|advert(?:s|isements?)?|badges?|emblems?|mascots?|caricatures?|infographics?|diagrams?|product shots?|product photos?|packaging|package designs?|t-?shirt designs?|shirt designs?|scenes?|characters?|concept art|wall art|canvas print|tattoo designs?|greeting cards?|birthday cards?|invitations?|business cards?|storyboards?|comics?|comic strips?|sprites?|emojis?|clip ?art)";
  var D1_VERBS = "(?:create|creates|creating|generate|generates|generating|draw|draws|paint|paints|illustrate|illustrates|render|renders|design|designs|designing|make|makes|making|produce|produces|sketch|sketches|craft|imagine|imagining|visuali[sz]e|mock up|mock-up|whip up|whip me up|put together|come up with|show me|show us|give me|give us|send me|get me|i want|i'd want|i need|i'd need|i'd like|id like|i would like|i'd love|id love|i would love|can i get|could i get|can i have|could i have|can you|could you|would you|please|turn (?:this|that|it|my [\\w' ]{1,30}?) into|convert (?:this|that|it) into)";
  var D1_VERB_NOUN = new RegExp("\\b" + D1_VERBS + "\\b[^.?!\\n]{0,70}?\\b" + D1_VISUAL + "\\b", "i");
  var D1_LEADING_VISUAL = new RegExp("^\\s*(?:please\\s+)?(?:an?\\s+|the\\s+)?" + D1_VISUAL + "\\s+(?:of|showing|depicting|featuring|for|with)\\b", "i");
  var D1_DRAW_START = /^\s*(?:please\s+|can you\s+|could you\s+)?(?:draw|paint|sketch|illustrate)\b(?:\s+(?:me|us))?\s+\S+/i;
  var D1_LOOK_LIKE = /\b(?:show me|show us|let me see|can i see|could i see|i want to see|i'd like to see|what would|what does|what do)\b[^.?!\n]{0,80}\blook(?:s)? like\b/i;
  var D1_IMAGINE = /^\s*(?:please\s+|can you\s+|could you\s+)?(?:imagine|picture|visuali[sz]e|envision)\s+(?:a|an|the|me|us)?\s*\S+/i;
  var D1_TURN_STYLE = /\bturn\s+(?:this|that|it|me|my\s+[\w' ]{1,30}?)\s+into\s+(?:an?\s+)?(?:cartoon|anime|painting|drawing|sketch|caricature|pixel art|illustration|watercolou?r|comic|3d render)\b/i;
  var D1_TEXT_START = /^\s*(?:please\s+|hi[,!]?\s+|hello[,!]?\s+)?(?:(?:can|could|would|will)\s+you\s+(?:please\s+)?)?(?:please\s+)?(?:write|rewrite|explain|describe|summari[sz]e|translate|compare|review|analy[sz]e|analyse|define|list|outline|caption|proofread|tell me|draft|compose|suggest|recommend|brainstorm|give me (?:ideas|tips|advice|examples|a list|some ideas)|help me (?:write|understand|learn|code|build|fix)|teach me|debug|fix|refactor|implement|code|program|calculate|solve|critique|rate|name|research)\b/i;
  var D1_QUESTION = /^\s*(?:what|what's|whats|why|who|whom|whose|when|where|which|how)\b/i;
  var D1_WANTS_TEXT = /\b(?:want|need|like|love)\s+(?:you\s+)?to\s+(?:write|explain|describe|understand|learn|know|summari[sz]e|translate|review|analy[sz]e|compare|read|edit|resize|crop|compress|convert|optimi[sz]e)\b/i;
  var D1_IN_WORDS = /\b(?:in words|as text|in text|in prose|in writing|written description|word picture)\b/i;
  var D1_CODE = /\b(?:code|coding|program|programme|script|function|snippet|algorithm|regex|sql query|component|class)\b|\b(?:html|css|jsx|tsx|xml|svg code|markdown)\b|\bimg tag\b|\b(?:in|using|with)\s+(?:python|javascript|typescript|java|css|html|react|node\.?js|pillow|matplotlib|canvas api)\b/i;
  var D1_EXISTING = /\b(?:resize|crop|compress|upload|convert|edit|retouch|remove the background|background remov\w*|ocr|extract text|read the text|file format|formats?|seo|alt text|sitemap)\b[^.?!\n]{0,40}\b(?:photo|photos|image|images|picture|pictures|logo|pic|file|png|jpe?g)\b|\b(?:photo|image|picture)s?\s+(?:editing|editor|compression|resizing)\b/i;
  var D1_BORDERLINE = /\b(?:photorealistic|photo-realistic|realistic|watercolou?r|cinematic|neon|cyberpunk|vintage|retro|anime|pixel art|oil painting|3d|isometric|minimalist|steampunk|fantasy|surreal|in the style of|standing in|sitting on|flying over|looking at|against a|background|colou?r palette|aesthetic|something (?:bold|cool|nice|fun|eye-catching|striking|creative|bright|colourful|colorful)|for my (?:shop|business|brand|channel|video|cafe|bakery|restaurant|salon|gym|band|podcast|youtube|instagram|tiktok)|grand opening|mood board|moodboard)\b/i;
  function imagePromptHint(prompt) {
    var text = String(prompt || "").trim();
    if (text.length < 4) return "text";
    if (D1_TEXT_START.test(text)) return "text";
    if (D1_QUESTION.test(text) && !D1_LOOK_LIKE.test(text)) return "text";
    if (D1_WANTS_TEXT.test(text) || D1_IN_WORDS.test(text) || D1_CODE.test(text) || D1_EXISTING.test(text)) return "text";
    if (D1_LOOK_LIKE.test(text) || D1_TURN_STYLE.test(text) || D1_VERB_NOUN.test(text) || D1_LEADING_VISUAL.test(text) || D1_DRAW_START.test(text) || D1_IMAGINE.test(text)) return "image";
    if (text.length <= 280 && D1_BORDERLINE.test(text)) return "maybe";
    return "text";
  }
  function looksLikeImagePrompt(prompt) { return imagePromptHint(prompt) === "image"; }

  function askStream(message, sentMode, onText) {
    /* Image requests (manual or auto-detected), and borderline wording the server may treat as an image,
       use the plain JSON path so an image always comes back inline. */
    var hint = imageMode ? "text" : imagePromptHint(message);
    if (trialMissing || imageMode || hint !== "text" || typeof ReadableStream === "undefined") return ask(message, sentMode);
    var trialBody = { message: message, prompt: message, mode: sentMode, stream: true };
    trialBody.reasoningMode = outModes.reasoningMode; trialBody.specialistRole = outModes.specialistRole; trialBody.outputDepth = outModes.outputDepth; trialBody.outputTone = outModes.outputTone;
    return fetch(BASE + "/api/widget/trial", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(trialBody) }).then(function (r) {
      if (r.status === 404 || r.status === 405 || r.status === 501) { trialMissing = true; return ask(message, sentMode); }
      return readStream(r, onText);
    }).catch(function () { return ask(message, sentMode); });
  }
  function ask(message, sentMode) {
    var chat = function () { return post("/api/widget/chat", { widgetKey: WIDGET_KEY, message: message, mode: sentMode, history: history.slice(-10), reasoningMode: outModes.reasoningMode, specialistRole: outModes.specialistRole, outputDepth: outModes.outputDepth, outputTone: outModes.outputTone }); };
    if (trialMissing) return chat();
    var trialBody = { message: message, prompt: message, mode: sentMode };
    trialBody.reasoningMode = outModes.reasoningMode; trialBody.specialistRole = outModes.specialistRole; trialBody.outputDepth = outModes.outputDepth; trialBody.outputTone = outModes.outputTone;
    if (imageMode) trialBody.forceImage = true;
    if (imageMode) trialBody.forceImage = true;
    return post("/api/widget/trial", trialBody, true).then(function (res) {
      if (res.status === 404 || res.status === 405 || res.status === 501) { trialMissing = true; return chat(); }
      return res;
    }).catch(function () { trialMissing = true; return chat(); });
  }

  /* Full screen chat view (owner request, 24 Dec 2026): the moment a prompt is sent, the answer fills the screen
     like a chat app and the prompt bar docks at the bottom. Close returns the bar to its place on the page. */
  var overlay = null, scrollArea = null, dock = null, chatOpen = false, savedScroll = 0;
  var marks = [];
  function mark(node) {
    if (!node) return;
    var ph = document.createComment("d1c slot");
    node.parentNode.insertBefore(ph, node);
    marks.push({ node: node, ph: ph });
  }
  function buildOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "d1c-overlay";
    overlay.id = "d1c-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "DALI One Chat");
    overlay.innerHTML =
      '<header class="d1c-top">' +
        '<span class="d1c-brand"><img src="/assets/dali-symbol.svg?v=2026-12-06" width="36" height="28" alt="" aria-hidden="true"><span><span class="dali-mark">DALI</span> <span class="d1c-one">One</span></span></span>' +
        '<span class="d1c-actions">' +
          '<button type="button" class="d1c-btn d1c-new"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="d1c-new-label">New Chat</span></button>' +
          '<button type="button" class="d1c-btn d1c-close" aria-label="Close Chat And Return To The Page"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' +
        '</span>' +
      '</header>' +
      '<div class="d1c-scroll"><div class="d1c-col"></div></div>' +
      '<div class="d1c-dock"><div class="d1c-dock-inner"><div class="d1c-dock-meta"></div><p class="d1c-note">DALI One can make mistakes. Check important details.</p></div></div>';
    document.body.appendChild(overlay);
    scrollArea = overlay.querySelector(".d1c-scroll");
    scrollArea.addEventListener("scroll", function () { stick = nearBottom(); }, { passive: true });
    dock = overlay.querySelector(".d1c-dock-inner");
    overlay.querySelector(".d1c-close").addEventListener("click", closeChat);
    overlay.querySelector(".d1c-new").addEventListener("click", newChat);
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && chatOpen) closeChat(); });
  }
  function openChat() {
    buildOverlay();
    if (chatOpen) return;
    chatOpen = true;
    savedScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
    var col = overlay.querySelector(".d1c-col");
    var meta = overlay.querySelector(".d1c-dock-meta");
    if (!marks.length) { mark(thread); mark(status); mark(unlock); mark(form); mark(count); }
    col.appendChild(thread);
    col.appendChild(status);
    col.appendChild(unlock);
    meta.appendChild(count);
    dock.insertBefore(form, dock.querySelector(".d1c-note"));
    overlay.hidden = false;
    document.documentElement.classList.add("d1c-lock");
    toBottom();
  }
  function putBack() {
    marks.forEach(function (m) { if (m.ph.parentNode) m.ph.parentNode.insertBefore(m.node, m.ph); });
  }
  function closeChat() {
    if (!chatOpen) return;
    chatOpen = false;
    raStopActive();
    raCloseMenu();
    putBack();
    overlay.hidden = true;
    document.documentElement.classList.remove("d1c-lock");
    input.value = "";
    syncOpen();
    try { window.scrollTo(0, savedScroll); } catch (e) {}
  }
  function newChat() {
    cancelReveals();
    busy = false; run.disabled = used() >= MAX;
    raStopActive();
    raCloseMenu();
    thread.textContent = "";
    history = [];
    answerRecords = [];
    closeMoreMenu();
    status.hidden = true;
    input.value = "";
    syncOpen();
    if (!input.disabled) input.focus();
  }
  function nearBottom() {
    if (!chatOpen || !scrollArea) return true;
    return scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight < 96;
  }
  var stick = true;
  function toBottom(force) {
    if (!chatOpen || !scrollArea) return;
    if (force === true) stick = true;
    if (!stick) return;
    requestAnimationFrame(function () { if (stick && scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight; });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (busy || leftNow() <= 0) { if (leftNow() <= 0) lock(); return; }
    var message = input.value.trim();
    if (!message) { input.focus(); return; }
    openChat();
    busy = true; run.disabled = true;
    var sentMode = mode;
    var autoImage = !imageMode && looksLikeImagePrompt(message);
    statusText.textContent = (imageMode || autoImage) ? "DALI One is creating your image" : (sentMode === "SMART" ? "Smart Route is thinking" : "Dali Consensus is thinking");
    status.hidden = false;
    addQuestion(message);
    lastQuestion = message;
    input.value = "";
    syncOpen();
    toBottom(true);
    var gen = chatGen;
    var finishTurn = function () {
      if (gen !== chatGen) return;
      busy = false; status.hidden = true;
      refresh();
      if (used() < MAX) { run.disabled = false; }
    };
    /* Streamed pieces are held back: the three dots stay until the full reply is ready, then it is revealed word by word. */
    askStream(message, sentMode, function () {}).then(function (res) {
      if (gen !== chatGen) return;
      var d = res.data || {};
      if (res.status === 429 || d.remainingPrompts === 0 && !d.reply) {
        setUsed(MAX);
        addAnswer("You have used your 5 free prompts for today. Come back tomorrow for 5 fresh free prompts, or sign in free with Google below to unlock 10 free prompts per day.", null);
        return;
      }
      var imageSrc = res.ok ? safeImage(d.imageUrl) : null;
      var reply = d.reply || d.response || d.answer || d.text || (imageSrc ? "Here is your image, created by DALI One." : "");
      if (!res.ok || !reply) {
        if (!input.value) { input.value = message; syncOpen(); } /* keep the question so it can be sent again */
        if (d.error && (res.status === 400 || res.status === 503)) addAnswer(String(d.error), null);
        else addAnswer("Sorry, DALI One could not answer just now. Please try again in a moment, or open DALI One to keep going.", null);
        return;
      }
      addAnswer(String(reply), d, sentMode, imageSrc, !imageSrc, finishTurn);
      history.push({ role: "user", content: message }, { role: "assistant", content: String(reply) });
      /* The friendly image limit reply spends nothing, so only the server count applies there. */
      var noSpend = d.imageLimitReached === true || d.kind === "image_limit";
      var n = noSpend ? used() : used() + (imageSrc ? 2.5 : 1);
      var rem = typeof d.remainingUses === "number" ? d.remainingUses : d.remainingPrompts;
      rem = typeof rem === "string" ? parseFloat(rem) : rem;
      if (typeof rem === "number" && !isNaN(rem)) {
        var fromServer = MAX - Math.max(0, Math.min(MAX, rem));
        n = noSpend ? fromServer : Math.max(n, fromServer);
      }
      setUsed(round1(Math.max(0, Math.min(MAX, n))));
      input.value = "";
      syncOpen();
    }, function () {
      if (gen !== chatGen) return;
      if (!input.value) { input.value = message; syncOpen(); }
      addAnswer("Sorry, DALI One could not be reached just now. Your question is still in the box, so check your connection and send it again.", null);
      finishTurn();
    }).then(function () {
      /* Answers that are revealed word by word release the composer when the reveal finishes. */
      if (gen !== chatGen) return;
      if (!activeReveal) finishTurn();
    });
  });
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); if (form.requestSubmit) form.requestSubmit(); else run.click(); }
  });


  /* Reasoning and Specialist Modes (DW-93, 25 December 2026): one compact Modes pill opens a sectioned sheet. */
  var outModes = { reasoningMode: "SMART_ROUTE", specialistRole: "GENERAL", outputDepth: "BALANCED", outputTone: "NATURAL" };
  (function () {
    var row = box.querySelector(".dsa-img-row");
    if (!row) return;
    if (imgToggle) imgToggle.hidden = true;
    var oldModes = box.querySelector(".dsa-try-modes");
    if (oldModes) oldModes.hidden = true;
    var SVG = {
      route: '<circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18H14a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5.6"/>',
      brain: '<path d="M12 4.5a3 3 0 0 0-5.6 1.4A3 3 0 0 0 4.5 11a3 3 0 0 0 1.6 4.6A3 3 0 0 0 12 19.5z"/><path d="M12 4.5a3 3 0 0 1 5.6 1.4A3 3 0 0 1 19.5 11a3 3 0 0 1-1.6 4.6A3 3 0 0 1 12 19.5z"/><path d="M12 4.5v15"/>',
      layers: '<path d="M12 3.5 3.5 8 12 12.5 20.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16 8.5 4.5 8.5-4.5"/>',
      bolt: '<path d="M13 2.8 5 13.5h6l-1 7.7 8-10.7h-6z"/>',
      spark: '<path d="M12 3.2c.6 4.4 2.4 6.2 6.8 6.8-4.4.6-6.2 2.4-6.8 6.8-.6-4.4-2.4-6.2-6.8-6.8 4.4-.6 6.2-2.4 6.8-6.8z"/>',
      code: '<path d="m8.5 7.5-5 4.5 5 4.5"/><path d="m15.5 7.5 5 4.5-5 4.5"/><path d="m13.5 5-3 14"/>',
      image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17.5 4.5-4.5 3 3 2.5-2.5 4 4"/>',
      search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
      pen: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
      target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>'
    };
    function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + SVG[n] + '</svg>'; }
    var REASONING = [
      ["SMART_ROUTE", "Smart Route", "Picks the best engine for your prompt", "route"],
      ["DEEP_THINK", "Deep Think", "Step by step reasoning for harder questions", "brain"],
      ["CONSENSUS", "3-AI Consensus", "Combines OpenAI, Grok and Gemini", "layers"],
      ["FAST_DIRECT", "Fast Direct", "Quick, concise answers", "bolt"]
    ];
    var SPECIALISTS = [
      ["GENERAL", "General AI", "All purpose help for any need", "spark"],
      ["PROGRAMMER", "Programmer", "Senior engineer for clean code and debugging", "code"],
      ["IMAGE", "Image Generator", "Create an image from your description", "image"],
      ["RESEARCHER", "Researcher", "Evidence first breakdowns", "search"],
      ["WRITER", "Writer", "Sharp copy, emails and posts", "pen"],
      ["STRATEGIST", "Strategist", "Business plans, pricing and decisions", "target"],
      ["TUTOR", "Tutor", "Clear teaching, step by step", "book"]
    ];
    var DEPTHS = [["BRIEF", "Brief"], ["BALANCED", "Balanced"], ["DETAILED", "Detailed"]];
    var TONES = [["NATURAL", "Natural"], ["EXECUTIVE", "Executive"], ["DIRECT", "Direct"]];
    function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i]; return list[0]; }
    function isDefault() { return outModes.reasoningMode === "SMART_ROUTE" && outModes.specialistRole === "GENERAL" && outModes.outputDepth === "BALANCED" && outModes.outputTone === "NATURAL"; }
    function label() {
      var r = find(REASONING, outModes.reasoningMode)[1];
      var sp = outModes.specialistRole === "GENERAL" ? "" : find(SPECIALISTS, outModes.specialistRole)[1];
      if (sp) {
        if (outModes.reasoningMode === "DEEP_THINK") return sp + " \u00b7 Deep";
        if (outModes.reasoningMode !== "SMART_ROUTE") return sp + " \u00b7 " + r;
        return sp;
      }
      if (outModes.reasoningMode === "SMART_ROUTE" && (outModes.outputDepth !== "BALANCED" || outModes.outputTone !== "NATURAL")) {
        return "Smart Route \u00b7 " + (outModes.outputDepth !== "BALANCED" ? find(DEPTHS, outModes.outputDepth)[1] : find(TONES, outModes.outputTone)[1]);
      }
      return r;
    }
    function activeIcon() {
      if (outModes.specialistRole !== "GENERAL") return find(SPECIALISTS, outModes.specialistRole)[3];
      return find(REASONING, outModes.reasoningMode)[3];
    }
    var root = document.createElement("div");
    root.className = "dsa-modes";
    root.id = "dsa-modes";
    var opts = function (list, key, group) {
      return '<div class="dsa-modes-grid" role="radiogroup" aria-label="' + group + '">' + list.map(function (o) {
        return '<button type="button" role="radio" aria-checked="false" class="dsa-modes-opt" data-key="' + key + '" data-val="' + o[0] + '"><span class="dsa-modes-ico">' + icon(o[3]) + '</span><span class="dsa-modes-txt"><span class="dsa-modes-name">' + o[1] + '</span><span class="dsa-modes-desc">' + o[2] + '</span></span></button>';
      }).join("") + '</div>';
    };
    var seg = function (list, key, group) {
      return '<div class="dsa-modes-seg" role="radiogroup" aria-label="' + group + '">' + list.map(function (o) {
        return '<button type="button" role="radio" aria-checked="false" data-key="' + key + '" data-val="' + o[0] + '">' + o[1] + '</button>';
      }).join("") + '</div>';
    };
    root.innerHTML =
      '<span class="dsa-modes-wrap">' +
        '<button type="button" class="dsa-modes-pill" id="dsa-modes-pill" aria-haspopup="dialog" aria-expanded="false">' +
          '<span class="dsa-modes-gem" aria-hidden="true"></span><span class="dsa-modes-label"></span>' +
          '<svg class="dsa-modes-chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<button type="button" class="dsa-modes-reset" id="dsa-modes-reset" aria-label="Reset Modes To Smart Route" hidden><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
      '</span>';
    row.insertBefore(root, row.firstChild);
    var backdrop = document.createElement("div");
    backdrop.className = "dsa-modes-backdrop";
    backdrop.hidden = true;
    var sheet = document.createElement("div");
    sheet.className = "dsa-modes-sheet";
    sheet.id = "dsa-modes-sheet";
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "Modes And Output");
    sheet.innerHTML =
      '<div class="dsa-modes-head"><span class="dsa-modes-title">Modes And Output</span><button type="button" class="dsa-modes-done">Done</button></div>' +
      '<p class="dsa-modes-sec">Reasoning Engine</p>' + opts(REASONING, "reasoningMode", "Reasoning Engine") +
      '<p class="dsa-modes-sec">Specialist Studio</p>' + opts(SPECIALISTS, "specialistRole", "Specialist Studio") +
      '<p class="dsa-modes-sec">Output Parameters</p>' +
      '<div class="dsa-modes-param"><span class="dsa-modes-pname">Depth</span>' + seg(DEPTHS, "outputDepth", "Depth") + '</div>' +
      '<div class="dsa-modes-param"><span class="dsa-modes-pname">Tone</span>' + seg(TONES, "outputTone", "Tone") + '</div>' +
      '<button type="button" class="dsa-modes-resetall" hidden>Reset To Defaults</button>';
    root.appendChild(backdrop);
    root.appendChild(sheet);
    var pill = root.querySelector("#dsa-modes-pill");
    var reset = root.querySelector("#dsa-modes-reset");
    var resetAll = sheet.querySelector(".dsa-modes-resetall");
    var wrap = root.querySelector(".dsa-modes-wrap");
    function sync() {
      var lab = label();
      root.querySelector(".dsa-modes-label").textContent = lab;
      root.querySelector(".dsa-modes-gem").innerHTML = icon(activeIcon());
      pill.setAttribute("aria-label", "Modes: " + lab);
      var def = isDefault();
      reset.hidden = def;
      resetAll.hidden = def;
      wrap.classList.toggle("is-active", !def);
      [].slice.call(sheet.querySelectorAll("[data-key]")).forEach(function (b) {
        var on = outModes[b.getAttribute("data-key")] === b.getAttribute("data-val");
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
        var tick = b.querySelector(".dsa-modes-tick");
        if (on && !tick && b.classList.contains("dsa-modes-opt")) { tick = document.createElement("span"); tick.className = "dsa-modes-tick"; tick.setAttribute("aria-hidden", "true"); tick.textContent = "\u2713"; b.appendChild(tick); }
        if (!on && tick) tick.parentNode.removeChild(tick);
      });
      mode = outModes.reasoningMode === "CONSENSUS" ? "CONSENSUS" : "SMART";
      setImageMode(outModes.specialistRole === "IMAGE");
      if (imgToggle) imgToggle.hidden = true;
    }
    function setOpen(on) {
      sheet.hidden = !on;
      backdrop.hidden = !on;
      pill.setAttribute("aria-expanded", on ? "true" : "false");
      if (on && window.matchMedia("(max-width: 640px)").matches) {
        /* Lift the sheet to the body so transformed parents cannot trap the fixed bottom sheet. */
        document.body.appendChild(backdrop);
        document.body.appendChild(sheet);
      } else if (on) {
        root.appendChild(backdrop);
        root.appendChild(sheet);
      }
    }
    pill.addEventListener("click", function () { setOpen(sheet.hidden); });
    reset.addEventListener("click", function () { outModes = { reasoningMode: "SMART_ROUTE", specialistRole: "GENERAL", outputDepth: "BALANCED", outputTone: "NATURAL" }; sync(); });
    resetAll.addEventListener("click", function () { outModes = { reasoningMode: "SMART_ROUTE", specialistRole: "GENERAL", outputDepth: "BALANCED", outputTone: "NATURAL" }; sync(); });
    sheet.querySelector(".dsa-modes-done").addEventListener("click", function () { setOpen(false); pill.focus(); });
    backdrop.addEventListener("click", function () { setOpen(false); });
    sheet.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-key]") : null;
      if (!b) return;
      outModes[b.getAttribute("data-key")] = b.getAttribute("data-val");
      sync();
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !sheet.hidden) { setOpen(false); pill.focus(); } });
    document.addEventListener("mousedown", function (ev) {
      if (sheet.hidden) return;
      if (sheet.contains(ev.target) || root.contains(ev.target)) return;
      setOpen(false);
    });
    sync();
  })();

  refresh();
  syncOpen();
  /* DW-94: iOS style press and hold message mode for the DALI One chat (owner request, 25 December 2026).
     Hold a message bubble, or right click it on desktop, to lift it above a frosted backdrop with a
     floating emoji reaction pill above and a frosted action menu below. */
  (function holdMenu() {
    var HOLD_MS = 380, MOVE_LIMIT = 10;
    var REACTIONS = ["\uD83D\uDC4D", "\uD83D\uDC4E", "\u2764\uFE0F", "\uD83D\uDE02", "\uD83C\uDF89", "\uD83D\uDE2E"];
    var REACTION_NAMES = ["Thumbs Up", "Thumbs Down", "Heart", "Laughing", "Celebrate", "Surprised"];
    var reactions = typeof WeakMap === "function" ? new WeakMap() : null;
    var overlay = null, closeTimer = 0, suppressClick = false;
    var ICON = {
      reply: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17l-5-5 5-5M4 12h10a6 6 0 016 6v1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M5 15V6a2 2 0 012-2h9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
      select: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3M5 20h3M16 4h3M16 20h3M6.5 4v16M17.5 4v16M9 12h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
      read: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
      verdict: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v13M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      regen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    function bubbleFor(node) {
      if (!node || !node.closest) return null;
      if (!node.closest("#dsa-try-thread")) return null;
      var q = node.closest(".dsa-try-q");
      if (q) return { el: q, role: "user" };
      var a = node.closest(".dsa-try-a");
      if (a && !a.classList.contains("dsa-try-streaming") && (a.textContent || "").trim()) return { el: a, role: "assistant" };
      return null;
    }
    function textFor(hit) {
      if (hit.role === "user") return (hit.el.getAttribute("data-hold-text") || hit.el.textContent || "").trim();
      var stored = hit.el.getAttribute("data-hold-answer");
      if (stored && stored.trim()) return stored.trim();
      var clone = hit.el.cloneNode(true);
      [].slice.call(clone.querySelectorAll(".d1c-toolkit, .dsa-try-badges, .d1c-verdict, .d1c-devil, .d1c-checklist, .d1c-follow, .d1h-reaction-pill, .d1c-code-head")).forEach(function (n) { n.parentNode.removeChild(n); });
      return (clone.innerText || clone.textContent || "").trim();
    }
    function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

    function paintReactions() {
      if (!reactions) return;
      [].slice.call(thread.querySelectorAll(".dsa-try-q, .dsa-try-a")).forEach(function (b) {
        var emoji = reactions.get(b);
        var pill = b.querySelector(":scope > .d1h-reaction-pill");
        if (!emoji) { if (pill) pill.parentNode.removeChild(pill); return; }
        if (pill) { if (pill.textContent !== emoji) pill.textContent = emoji; return; }
        pill = el("span", "d1h-reaction-pill " + (b.classList.contains("dsa-try-q") ? "d1h-reaction-user" : "d1h-reaction-assistant"));
        pill.setAttribute("aria-label", "Your reaction");
        pill.textContent = emoji;
        var kit = b.querySelector(":scope > .d1c-toolkit");
        if (kit) b.insertBefore(pill, kit); else b.appendChild(pill);
      });
    }

    function closeHold(instant) {
      if (!overlay) return;
      var o = overlay; overlay = null;
      o.root.classList.add("is-closing");
      clearTimeout(closeTimer);
      var remove = function () { if (o.root.parentNode) o.root.parentNode.removeChild(o.root); };
      if (instant) remove(); else closeTimer = setTimeout(remove, 160);
    }

    function item(label, icon, fn, testid) {
      var b = el("button", "d1h-item");
      b.type = "button"; b.setAttribute("role", "menuitem");
      if (testid) b.setAttribute("data-testid", testid);
      var l = el("span", "d1h-item-label", label);
      var i = el("span", "d1h-item-icon"); i.innerHTML = icon;
      b.appendChild(l); b.appendChild(i);
      b.addEventListener("click", function (ev) { ev.stopPropagation(); fn(); });
      return b;
    }

    function place(stack, rect) {
      var vh = window.innerHeight;
      var pill = stack.querySelector(".d1h-reactions");
      var menu = stack.querySelector(".d1h-menu");
      var focus = stack.querySelector(".d1h-focus");
      var pillH = (pill ? pill.offsetHeight : 56) + 10;
      var menuH = (menu ? menu.offsetHeight : 280) + 10;
      var maxBubble = Math.max(96, vh - 28 - pillH - menuH);
      focus.style.maxHeight = Math.round(maxBubble) + "px";
      var bubbleH = Math.min(focus.scrollHeight, maxBubble);
      var top = rect.top - pillH;
      var total = pillH + bubbleH + menuH;
      if (top + total > vh - 14) top = vh - 14 - total;
      if (top < 14) top = 14;
      stack.style.top = Math.round(top) + "px";
      stack.style.visibility = "visible";
    }

    function openHold(hit) {
      closeHold(true);
      closeMoreMenu(); raCloseMenu();
      var rect = hit.el.getBoundingClientRect();
      var text = textFor(hit);
      buzz(12);
      hit.el.classList.remove("d1h-pop"); void hit.el.offsetWidth; hit.el.classList.add("d1h-pop");
      setTimeout(function () { hit.el.classList.remove("d1h-pop"); }, 520);
      suppressClick = true; setTimeout(function () { suppressClick = false; }, 700);

      var root = el("div", "d1h-root");
      root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Message Options");
      root.setAttribute("data-testid", "hold-menu");
      var backdrop = el("div", "d1h-backdrop");
      backdrop.setAttribute("data-testid", "hold-backdrop");
      backdrop.addEventListener("pointerdown", function (ev) { ev.preventDefault(); closeHold(); });
      root.appendChild(backdrop);
      root.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });

      var stack = el("div", "d1h-stack " + (hit.role === "user" ? "is-right" : "is-left"));
      stack.style.visibility = "hidden";
      var bar = el("div", "d1h-reactions");
      bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "React With An Emoji"); bar.setAttribute("data-testid", "hold-reactions");
      var current = reactions ? reactions.get(hit.el) : null;
      REACTIONS.forEach(function (emoji, i) {
        var b = el("button", "d1h-emoji" + (current === emoji ? " is-on" : ""));
        b.type = "button"; b.setAttribute("aria-label", REACTION_NAMES[i]); b.setAttribute("aria-pressed", current === emoji ? "true" : "false");
        var s = el("span", "", emoji); s.setAttribute("aria-hidden", "true"); b.appendChild(s);
        b.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (reactions) { if (reactions.get(hit.el) === emoji) reactions.delete(hit.el); else reactions.set(hit.el, emoji); }
          buzz(8); paintReactions(); closeHold();
        });
        bar.appendChild(b);
      });
      stack.appendChild(bar);

      var focus = el("div", "d1h-focus " + (hit.role === "user" ? "d1h-focus-user" : "d1h-focus-ai"));
      focus.setAttribute("data-testid", "hold-focus");
      var clone = hit.el.cloneNode(true);
      [].slice.call(clone.querySelectorAll(".d1h-reaction-pill")).forEach(function (n) { n.parentNode.removeChild(n); });
      if (hit.role === "user") {
        focus.className += " dsa-try-msg dsa-try-q";
        focus.textContent = text;
        focus.style.maxWidth = Math.max(120, Math.round(rect.width) + 2) + "px";
      } else {
        [].slice.call(clone.attributes).forEach(function (at) { if (at.name !== "class") clone.removeAttribute(at.name); });
        clone.classList.remove("d1h-pop");
        focus.appendChild(clone);
      }
      stack.appendChild(focus);

      var menu = el("div", "d1h-menu");
      menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", "Message Actions"); menu.setAttribute("data-testid", "hold-actions");
      menu.appendChild(item("Reply", ICON.reply, function () {
        var quoted = text.split("\n").map(function (line) { return "> " + line; }).join("\n") + "\n\n";
        closeHold();
        if (input.disabled) return;
        input.value = quoted;
        try { input.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
        setTimeout(function () {
          input.focus({ preventScroll: true });
          try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
        }, 200);
      }, "hold-reply"));
      menu.appendChild(item("Copy", ICON.copy, function () {
        closeHold();
        copyPlain(text).then(function (ok) { showToast(ok ? "Copied" : "Copy is unavailable"); });
      }, "hold-copy"));
      menu.appendChild(item("Select Text", ICON.select, function () {
        closeHold();
        hit.el.classList.add("d1h-selectable");
        setTimeout(function () {
          try {
            var range = document.createRange();
            range.selectNodeContents(hit.el);
            var sel = window.getSelection();
            sel.removeAllRanges(); sel.addRange(range);
          } catch (e) {}
        }, 200);
        showToast("Drag the handles to select text");
      }, "hold-select"));
      menu.appendChild(item("Read Aloud", ICON.read, function () {
        raUnlock();
        menu.textContent = "";
        menu.appendChild(el("p", "d1h-menu-title", "Choose A Voice"));
        READ_ALOUD_VOICES.forEach(function (voice) {
          var b = item(voice.label, ICON.read, function () {
            var player = raMakePlayer(text.replace(/```[a-zA-Z0-9_+#.-]*\n?/g, " ").trim());
            closeHold();
            raPlay(player, voice);
            showToast("Reading aloud with " + voice.label);
          });
          b.querySelector(".d1h-item-label").appendChild(el("small", "", voice.tagline));
          menu.appendChild(b);
        });
        place(stack, rect);
      }, "hold-read"));
      var verdictBtn = hit.role === "assistant" ? hit.el.querySelector('[data-testid="verdict-btn"]') : null;
      if (verdictBtn) {
        menu.appendChild(item("3-AI Verdict", ICON.verdict, function () {
          closeHold();
          verdictBtn.click();
          setTimeout(function () { try { hit.el.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {} }, 250);
        }, "hold-verdict"));
      }
      menu.appendChild(item("Share", ICON.share, function () {
        closeHold();
        if (navigator.share) {
          navigator.share({ title: "DALI One", text: text }).then(function () { showToast("Shared"); }, function (e) {
            if (e && e.name === "AbortError") return;
            copyPlain(text).then(function (ok) { showToast(ok ? "Copied to share" : "Share is unavailable"); });
          });
          return;
        }
        copyPlain(text).then(function (ok) { showToast(ok ? "Copied to share" : "Share is unavailable"); });
      }, "hold-share"));
      if (hit.role === "assistant") {
        menu.appendChild(item("Regenerate", ICON.regen, function () {
          var q = hit.el.getAttribute("data-hold-question") || lastQuestion;
          closeHold();
          if (q) submitPrompt(q);
        }, "hold-regen"));
      }
      stack.appendChild(menu);
      root.appendChild(stack);
      document.body.appendChild(root);
      overlay = { root: root, stack: stack, rect: rect };
      requestAnimationFrame(function () { if (overlay && overlay.root === root) place(stack, rect); });
    }

    var timer = 0, startX = 0, startY = 0, pending = null;
    function cancel() { clearTimeout(timer); timer = 0; pending = null; }
    document.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType === "mouse") return;
      var hit = bubbleFor(ev.target);
      if (!hit || hit.el.classList.contains("d1h-selectable")) return;
      startX = ev.clientX; startY = ev.clientY; pending = hit;
      clearTimeout(timer);
      timer = setTimeout(function () { if (pending) openHold(pending); pending = null; }, HOLD_MS);
    }, true);
    document.addEventListener("pointermove", function (ev) {
      if (!pending) return;
      if (Math.abs(ev.clientX - startX) > MOVE_LIMIT || Math.abs(ev.clientY - startY) > MOVE_LIMIT) cancel();
    }, true);
    document.addEventListener("pointerup", cancel, true);
    document.addEventListener("pointercancel", cancel, true);
    document.addEventListener("scroll", cancel, true);
    document.addEventListener("contextmenu", function (ev) {
      var hit = bubbleFor(ev.target);
      if (!hit || hit.el.classList.contains("d1h-selectable")) return;
      ev.preventDefault(); cancel(); openHold(hit);
    }, true);
    document.addEventListener("click", function (ev) {
      if (suppressClick && bubbleFor(ev.target)) { ev.preventDefault(); ev.stopPropagation(); }
    }, true);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && overlay) { ev.stopPropagation(); ev.preventDefault(); closeHold(); }
    }, true);
    window.addEventListener("resize", function () { if (overlay) place(overlay.stack, overlay.rect); });
    if (typeof MutationObserver === "function") {
      new MutationObserver(function () { paintReactions(); }).observe(thread, { childList: true, subtree: true });
    }
    document.body.classList.add("d1h-hold-ready");
  })();

})();
