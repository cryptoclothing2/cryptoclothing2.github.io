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
  function raFetch(text, voiceId) {
    var key = voiceId + "\u0000" + text;
    if (raAudioCache[key]) return raAudioCache[key];
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 40000);
    var opts = { method: "POST", mode: "cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text, voiceId: voiceId }) };
    if (ctrl) opts.signal = ctrl.signal;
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
  function raMakePlayer(text) {
    var player = { text: text, btn: null, phase: "idle", voiceLabel: "", token: 0, source: null };
    player.stop = function () {
      player.token++;
      var s = player.source;
      player.source = null;
      if (s) { try { s.onended = null; s.stop(); } catch (e) {} }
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
    raFetch(player.text, voice.id).then(function (buf) {
      if (player.token !== myToken) return null;
      if (!ctx) throw new Error("no audio engine");
      if (ctx.state === "suspended" && ctx.resume) { try { ctx.resume(); } catch (e) {} }
      return raDecode(ctx, buf);
    }).then(function (decoded) {
      if (!decoded || player.token !== myToken) return;
      var src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(ctx.destination);
      src.onended = function () {
        if (player.token !== myToken) return;
        player.source = null;
        if (raActive === player) raActive = null;
        raSetButton(player, "idle");
      };
      player.source = src;
      src.start(0);
      raSetButton(player, "playing");
    }).catch(function () {
      if (player.token !== myToken) return;
      if (raActive === player) raActive = null;
      raSetButton(player, "error");
      setTimeout(function () { if (player.token === myToken) raSetButton(player, "idle"); }, 2600);
    });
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

  function addAnswer(text, data, sentMode, imageSrc) {
    var a = document.createElement("div"); a.className = "dsa-try-msg dsa-try-a";
    if (data) {
      var row = document.createElement("div"); row.className = "dsa-try-badges";
      badges(data, sentMode).forEach(function (b) { var s = document.createElement("span"); s.className = "dsa-try-badge" + (b[1] ? " dsa-try-badge-consensus" : ""); s.textContent = b[0]; row.appendChild(s); });
      a.appendChild(row);
    }
    renderReply(a, text);
    if (imageSrc) addImage(a, imageSrc);
    addAnswerActions(a, text);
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
    input.value = "";
    syncOpen();
    toBottom();
    ask(message, sentMode).then(function (res) {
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
