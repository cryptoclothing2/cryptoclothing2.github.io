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
  var mode = "CONSENSUS", busy = false, history = [], trialMissing = false;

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
      else daliText(parent, m[2]);
      last = m.index + m[0].length;
    }
    if (last < text.length) daliText(parent, text.slice(last));
  }
  function renderReply(container, src) {
    var para = null, list = null;
    String(src).replace(/\r/g, "").split("\n").forEach(function (raw) {
      var line = raw.replace(/^\s*#{1,6}\s+/, "").trim();
      if (!line) { para = null; list = null; return; }
      var li = /^(?:[-*\u2022]|\d+[.)])\s+(.*)$/.exec(line);
      if (li) { para = null; if (!list) { list = document.createElement("ul"); container.appendChild(list); } var item = document.createElement("li"); inline(item, li[1]); list.appendChild(item); return; }
      list = null;
      if (!para) { para = document.createElement("p"); container.appendChild(para); } else para.appendChild(document.createElement("br"));
      inline(para, line);
    });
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
    var q = document.createElement("div"); q.className = "dsa-try-msg dsa-try-q"; daliText(q, text); thread.appendChild(q);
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
    actionPost({ action: "rewrite", prompt: question, answer: answer, style: style }).then(function (d) {
      addToolkitAnswer(String(d.reply || ""), question, null);
    }).catch(function (e) {
      addAnswer(e && e.message ? e.message : "Rewrite is unavailable right now. Please try again shortly.", null);
    }).then(function () { busy = false; status.hidden = true; refresh(); toBottom(); });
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

  function addToolkitAnswer(text, question, data) {
    var a = el("div", "dsa-try-msg dsa-try-a");
    if (data) {
      var row = el("div", "dsa-try-badges");
      badges(data, "SMART").forEach(function (b) { var s = el("span", "dsa-try-badge" + (b[1] ? " dsa-try-badge-consensus" : "")); s.textContent = b[0]; row.appendChild(s); });
      a.appendChild(row);
    }
    renderReply(a, text);
    addToolkit(a, text, question);
    thread.appendChild(a);
    if (chatOpen) toBottom();
  }

  var lastQuestion = "";
  function addAnswer(text, data, sentMode, imageSrc) {
    var a = document.createElement("div"); a.className = "dsa-try-msg dsa-try-a";
    if (data) {
      var row = document.createElement("div"); row.className = "dsa-try-badges";
      badges(data, sentMode).forEach(function (b) { var s = document.createElement("span"); s.className = "dsa-try-badge" + (b[1] ? " dsa-try-badge-consensus" : ""); s.textContent = b[0]; row.appendChild(s); });
      a.appendChild(row);
    }
    renderReply(a, text);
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
  function askStream(message, sentMode, onText) {
    if (trialMissing || imageMode || typeof ReadableStream === "undefined") return ask(message, sentMode);
    var trialBody = { message: message, prompt: message, mode: sentMode, stream: true };
    return fetch(BASE + "/api/widget/trial", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(trialBody) }).then(function (r) {
      if (r.status === 404 || r.status === 405 || r.status === 501) { trialMissing = true; return ask(message, sentMode); }
      return readStream(r, onText);
    }).catch(function () { return ask(message, sentMode); });
  }
  function ask(message, sentMode) {
    var chat = function () { return post("/api/widget/chat", { widgetKey: WIDGET_KEY, message: message, mode: sentMode, history: history.slice(-10) }); };
    if (trialMissing) return chat();
    var trialBody = { message: message, prompt: message, mode: sentMode };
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
        '<span class="d1c-brand"><img src="/assets/dali-one-outward-d.svg?v=2" width="36" height="28" alt="" aria-hidden="true"><span><span class="dali-mark">DALI</span> <span class="d1c-one">One</span></span></span>' +
        '<span class="d1c-actions">' +
          '<button type="button" class="d1c-btn d1c-new"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="d1c-new-label">New Chat</span></button>' +
          '<button type="button" class="d1c-btn d1c-close" aria-label="Close Chat And Return To The Page"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' +
        '</span>' +
      '</header>' +
      '<div class="d1c-scroll"><div class="d1c-col"></div></div>' +
      '<div class="d1c-dock"><div class="d1c-dock-inner"><div class="d1c-dock-meta"></div><p class="d1c-note">DALI One can make mistakes. Check important details.</p></div></div>';
    document.body.appendChild(overlay);
    scrollArea = overlay.querySelector(".d1c-scroll");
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
  function toBottom() {
    if (!chatOpen || !scrollArea) return;
    requestAnimationFrame(function () { scrollArea.scrollTop = scrollArea.scrollHeight; });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (busy || leftNow() <= 0) { if (leftNow() <= 0) lock(); return; }
    var message = input.value.trim();
    if (!message) { input.focus(); return; }
    openChat();
    busy = true; run.disabled = true;
    var sentMode = mode;
    statusText.textContent = imageMode ? "DALI One is creating your image" : (sentMode === "SMART" ? "Smart Route is thinking" : "Dali Consensus is thinking");
    status.hidden = false;
    addQuestion(message);
    lastQuestion = message;
    input.value = "";
    syncOpen();
    toBottom();
    var liveNode = null, liveBody = null;
    askStream(message, sentMode, function (partial) {
      if (!partial) return;
      if (!liveNode) {
        liveNode = el("div", "dsa-try-msg dsa-try-a dsa-try-streaming");
        liveNode.setAttribute("aria-live", "polite");
        liveBody = el("div", "d1c-stream-body");
        liveNode.appendChild(liveBody);
        thread.appendChild(liveNode);
        status.hidden = true;
      }
      liveBody.textContent = "";
      renderReply(liveBody, partial);
      toBottom();
    }).then(function (res) {
      if (liveNode && liveNode.parentNode) liveNode.parentNode.removeChild(liveNode);
      liveNode = null;
      var d = res.data || {};
      if (res.status === 429 || d.remainingPrompts === 0 && !d.reply) {
        setUsed(MAX);
        addAnswer("You have used your 5 free prompts for today. Come back tomorrow for 5 fresh free prompts, or sign in free with Google below to unlock 10 free prompts per day.", null);
        return;
      }
      var imageSrc = res.ok ? safeImage(d.imageUrl) : null;
      var reply = d.reply || d.response || d.answer || d.text || (imageSrc ? "Here is your image, created by DALI One." : "");
      if (!res.ok || !reply) {
        if (d.error && (res.status === 400 || res.status === 503)) addAnswer(String(d.error), null);
        else addAnswer("Sorry, DALI One could not answer just now. Please try again in a moment, or open DALI One to keep going.", null);
        return;
      }
      addAnswer(String(reply), d, sentMode, imageSrc);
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
    }).catch(function () {
      addAnswer("Sorry, DALI One could not be reached just now. Please check your connection and try again.", null);
    }).then(function () {
      busy = false; status.hidden = true;
      refresh();
      if (used() < MAX) { run.disabled = false; }
    });
  });
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); if (form.requestSubmit) form.requestSubmit(); else run.click(); }
  });

  refresh();
  syncOpen();
})();
