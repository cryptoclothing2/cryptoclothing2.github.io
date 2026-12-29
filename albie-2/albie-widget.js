/* Ask Albie 2.0: a friendly science-wizard AI buddy for people new to AI.
   Shared widget for DALI One, DALI Two and DALI Three. No dependencies, no inline HTML injection.
   Website copy for www.dali-ai.co.uk: adds the website site map and calls the DALI One Ask Albie 2.0 API. */
(function () {
  "use strict";
  if (window.__albie2Loaded) return;
  window.__albie2Loaded = true;

  var script = document.currentScript;
  var site = (script && script.getAttribute("data-albie-site")) || detectSite();
  var base = "/albie-2/";

  function detectSite() {
    var h = location.hostname;
    if (h.indexOf("three.") === 0) return "three";
    if (h.indexOf("two.") === 0) return "two";
    if (h === "www.dali-ai.co.uk" || h === "dali-ai.co.uk" || h === "cryptoclothing2.github.io") return "website";
    return "one";
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ---------- Site map: where Albie can take people ----------
  function visible(node) {
    if (!node) return false;
    var r = node.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function firstVisible(selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var list = document.querySelectorAll(selectors[i]);
      for (var j = 0; j < list.length; j++) if (visible(list[j])) return list[j];
    }
    return null;
  }
  function flash(node) {
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    var old = node.style.boxShadow;
    node.style.transition = "box-shadow .3s ease";
    node.style.boxShadow = "0 0 0 3px #FFE45C, 0 0 28px rgba(255,228,92,.8)";
    setTimeout(function () { node.style.boxShadow = old; }, 2200);
  }
  function goSelector(selectors, fallbackHref) {
    return function () {
      var node = firstVisible(selectors);
      if (node) {
        if (node.tagName === "BUTTON" || node.getAttribute("role") === "button" || node.tagName === "A") {
          if (node.tagName === "BUTTON") node.click();
        }
        flash(node);
        return true;
      }
      if (fallbackHref) { location.href = fallbackHref; return true; }
      return false;
    };
  }
  function clickSelector(selectors, fallbackHref) {
    return function () {
      var node = firstVisible(selectors);
      if (node) { node.click(); flash(node); return true; }
      if (fallbackHref) { location.href = fallbackHref; return true; }
      return false;
    };
  }

  var MAPS = {
    one: [
      { label: "Tools", words: ["tool", "tools", "helper", "helpers"], run: clickSelector(['[data-testid="home-tools-button"]', '[data-testid="chat-tools-button"]', '[data-testid="member-dali-tools-button"]'], "/#demo") },
      { label: "Tutorials", words: ["tutorial", "tutorials", "learn", "guide", "how to"], run: clickSelector(['[data-testid="home-tutorials-button"]', '[data-testid="chat-tutorials-button"]', '[data-testid="member-tutorials-button"]'], "/") },
      { label: "Image Generator", words: ["image", "picture", "photo", "draw", "art"], run: clickSelector(['[data-testid="dali-search-image"]', "#image-generator-toggle", "#image-generator-toggle-dock"], "/#dali-search") },
      { label: "Ask a question", words: ["chat", "ask", "question", "search", "prompt", "start"], run: goSelector(["#dali-search-input", "#demo-prompt", "#member-composer textarea", "textarea"], "/") },
      { label: "Pricing and plans", words: ["pricing", "price", "plan", "plans", "cost", "upgrade", "top up", "topup"], run: goSelector(["#pricing"], "/#pricing") },
      { label: "What DALI One can do", words: ["features", "capabilities", "modes", "consensus", "smart"], run: goSelector(["#capabilities", "#chat-top-modes"], "/#capabilities") },
      { label: "Sign in", words: ["sign in", "login", "log in", "account"], run: function () { location.href = "/login"; return true; } }
    ],
    two: [
      { label: "Multi-AI Consensus", words: ["consensus", "multi", "several", "compare"], run: clickSelector(['[data-testid="mode-consensus"]', "#mode-consensus"], "/#demo") },
      { label: "Smart Route", words: ["smart", "route", "smart route"], run: clickSelector(['[data-testid="mode-smart-route"]', "#mode-smart-route"], "/#demo") },
      { label: "Image Generator", words: ["image", "picture", "photo", "draw", "art"], run: clickSelector(['[data-testid="dali-search-image"]', "#image-generator-toggle", "#image-generator-toggle-dock"], "/#dali-search") },
      { label: "Ask a question", words: ["chat", "ask", "question", "search", "prompt", "start"], run: goSelector(["#dali-search-input", "#demo-prompt", "#member-composer textarea", "textarea"], "/") },
      { label: "Pricing and plans", words: ["pricing", "price", "plan", "plans", "cost", "upgrade", "top up", "topup"], run: goSelector(["#pricing"], "/#pricing") },
      { label: "AI engines", words: ["engine", "engines", "models", "features", "capabilities"], run: goSelector(["#engines", "#capabilities"], "/#engines") },
      { label: "Sign in", words: ["sign in", "login", "log in", "account"], run: function () { location.href = "/login"; return true; } }
    ],
    three: [
      { label: "Image studio", words: ["image", "picture", "photo", "draw", "art"], run: clickSelector(["#modeImage"], "/#studio") },
      { label: "Video studio", words: ["video", "movie", "clip", "animate", "animation"], run: clickSelector(["#modeVideo"], "/#studio") },
      { label: "Creative Battle", words: ["battle", "versus", "compare"], run: clickSelector(["#modeBattle"], "/#studio") },
      { label: "Synergy studio", words: ["synergy", "combine"], run: clickSelector(["#modeSynergy"], "/#studio") },
      { label: "Prompt box", words: ["prompt", "start", "create", "make", "chat", "ask"], run: goSelector(["#promptInput"], "/#studio") },
      { label: "Your gallery", words: ["gallery", "saved", "creations", "history"], run: goSelector(["#gallery"], "/#gallery") },
      { label: "Sign in", words: ["sign in", "login", "log in", "account"], run: clickSelector(["#signInBtn"], "/") }
    ]
  };
  // www.dali-ai.co.uk is a static site, so Albie talks to the DALI One Ask Albie 2.0 API.
  var isWebsite = site === "website" || site === "main";
  var apiBase = isWebsite ? "https://one.dali-ai.co.uk" : "";
  function goTo(href) {
    return function () { location.href = href; return true; };
  }
  var WEBSITE_MAP = [
    { label: "DALI One", words: ["dali one", "one", "chat", "ask", "question", "image", "tools", "tutorials"], run: goTo("https://one.dali-ai.co.uk/") },
    { label: "DALI Two", words: ["dali two", "two", "consensus", "multi ai", "compare"], run: goTo("https://two.dali-ai.co.uk/") },
    { label: "DALI Three", words: ["dali three", "three", "video", "studio", "creative"], run: goTo("https://three.dali-ai.co.uk/") },
    { label: "DALI Pay", words: ["dali pay", "pay", "payment", "payments", "invoice", "invoices"], run: goTo("/products/dali-pay/") },
    { label: "DALI Intel", words: ["dali intel", "intel", "research", "insights"], run: goTo("/products/dali-intel/") },
    { label: "Products", words: ["product", "products", "apps", "ecosystem"], run: goTo("/products/") },
    { label: "Pricing and plans", words: ["pricing", "price", "prices", "plan", "plans", "cost", "membership"], run: goTo("/pricing/") },
    { label: "Community", words: ["community", "members", "forum"], run: goTo("/community/") },
    { label: "About", words: ["about", "company", "who", "mission", "story"], run: goTo("/company/") },
    { label: "Contact", words: ["contact", "support", "email", "help", "talk", "partner"], run: goTo("/company/#c-h") }
  ];
  MAPS.website = WEBSITE_MAP;
  MAPS.main = WEBSITE_MAP;
  var places = MAPS[site] || MAPS.one;

  function findPlaces(q) {
    q = q.toLowerCase().trim();
    if (!q) return [];
    var scored = [];
    places.forEach(function (p) {
      var s = 0;
      if (p.label.toLowerCase().indexOf(q) !== -1) s += 3;
      p.words.forEach(function (w) {
        if (w === q) s += 4;
        else if (w.indexOf(q) === 0 || q.indexOf(w) !== -1) s += 2;
      });
      if (s) scored.push({ p: p, s: s });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.map(function (x) { return x.p; });
  }

  // ---------- Build UI ----------
  var root = el("div");
  root.id = "albie2-root";

  var launcher = el("div", "albie2-launcher");
  var pill = el("button", "albie2-pill");
  pill.type = "button";
  pill.setAttribute("aria-label", "Ask Albie");
  var pillText = el("span", null, "Ask Albie");
  pill.appendChild(pillText);
  var avatarBtn = el("button", "albie2-avatar-btn");
  avatarBtn.type = "button";
  avatarBtn.setAttribute("aria-label", "Ask Albie, your friendly science-wizard AI buddy");
  avatarBtn.setAttribute("aria-haspopup", "dialog");
  var avatarImg = el("img");
  avatarImg.src = base + "albie-2-avatar.webp";
  avatarImg.alt = "";
  avatarImg.width = 78; avatarImg.height = 78;
  avatarBtn.appendChild(avatarImg);
  launcher.appendChild(pill);
  launcher.appendChild(avatarBtn);

  var panel = el("section", "albie2-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-label", "Ask Albie");
  panel.tabIndex = -1;

  var scenes = [
    { src: "albie-scene-lab.webp", alt: "Albie mixing glowing potions in his mini lab" },
    { src: "albie-scene-workshop.webp", alt: "Albie juggling glowing puzzle pieces in a starry workshop" },
    { src: "albie-scene-explorer.webp", alt: "Albie pointing at a glowing map to guide the way" }
  ];
  var sceneIdx = 0;
  var banner = el("div", "albie2-banner");
  var sceneImg = el("img", "albie2-scene");
  sceneImg.src = base + scenes[0].src;
  sceneImg.alt = scenes[0].alt;
  banner.appendChild(sceneImg);
  var nextBtn = el("button", "albie2-next", "Next Experiment");
  nextBtn.type = "button";
  nextBtn.addEventListener("click", function () {
    sceneIdx = (sceneIdx + 1) % scenes.length;
    sceneImg.style.opacity = "0";
    setTimeout(function () {
      sceneImg.src = base + scenes[sceneIdx].src;
      sceneImg.alt = scenes[sceneIdx].alt;
      sceneImg.style.opacity = "1";
    }, 220);
  });
  function headerIcon(pathData) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", pathData);
    svg.appendChild(path);
    return svg;
  }
  var sceneGroup = el("div", "albie2-scene-group");
  sceneGroup.appendChild(sceneImg);
  sceneGroup.appendChild(nextBtn);
  banner.appendChild(sceneGroup);

  var minBtn = el("button", "albie2-head-btn albie2-min");
  minBtn.type = "button";
  minBtn.setAttribute("aria-label", "Minimise Ask Albie");
  minBtn.title = "Minimise";
  minBtn.appendChild(headerIcon("M5 12h14"));

  var closeBtn = el("button", "albie2-head-btn albie2-close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close Ask Albie");
  closeBtn.title = "Close";
  closeBtn.appendChild(headerIcon("M6 6l12 12M18 6L6 18"));

  var head = el("div", "albie2-head");
  var headAv = el("img", "albie2-head-avatar");
  headAv.src = base + "albie-2-avatar.webp";
  headAv.alt = "Albie";
  var title = el("div", "albie2-title");
  title.appendChild(el("strong", null, "Ask Albie"));
  title.appendChild(el("small", null, "Your science-wizard AI buddy"));
  head.appendChild(headAv);
  head.appendChild(title);
  head.appendChild(minBtn);
  head.appendChild(closeBtn);
  panel.appendChild(head);

  var body = el("div", "albie2-body");
  var chips = el("div", "albie2-chips");
  ["Teach me an AI trick", "Explain AI like I'm 5", "What can I do here?", "Help me write something"].forEach(function (t) {
    var c = el("button", "albie2-chip", t);
    c.type = "button";
    c.addEventListener("click", function () { send(t); });
    chips.appendChild(c);
  });

  var searchForm = el("form", "albie2-search");
  searchForm.setAttribute("role", "search");
  var searchInput = el("input");
  searchInput.type = "search";
  searchInput.placeholder = "Quick Site Search / Go To...";
  searchInput.setAttribute("aria-label", "Quick Site Search or Go To");
  var searchBtn = el("button", null, "Go");
  searchBtn.type = "submit";
  searchForm.appendChild(searchInput);
  searchForm.appendChild(searchBtn);
  var results = el("div", "albie2-results");
  results.setAttribute("aria-live", "polite");

  function renderResults(q) {
    while (results.firstChild) results.removeChild(results.firstChild);
    var found = findPlaces(q);
    if (!q.trim()) return;
    if (!found.length) {
      results.appendChild(el("div", "albie2-note", "Hmm, I could not find that spot. Try words like " + places.slice(0, 3).map(function (p) { return p.label.toLowerCase(); }).join(", ") + "."));
      return;
    }
    found.slice(0, 4).forEach(function (p) {
      var b = el("button", "albie2-result");
      b.type = "button";
      b.appendChild(el("span", null, p.label));
      b.appendChild(el("small", null, "Take me there"));
      b.addEventListener("click", function () {
        closePanel(false);
        setTimeout(function () { p.run(); }, 120);
      });
      results.appendChild(b);
    });
  }
  searchInput.addEventListener("input", function () {
    renderResults(searchInput.value);
    scroller.scrollTop = searchInput.value.trim() ? 0 : scroller.scrollHeight;
  });
  searchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var found = findPlaces(searchInput.value);
    if (found.length) {
      closePanel(false);
      setTimeout(function () { found[0].run(); }, 120);
    } else renderResults(searchInput.value);
  });

  var toolbar = el("div", "albie2-toolbar");
  var autoLabel = el("label", "albie2-auto");
  var autoBox = el("input");
  autoBox.type = "checkbox";
  autoBox.checked = false;
  autoBox.addEventListener("change", function () { if (autoBox.checked) unlockForSpeech(!serverVoiceUsable()); });
  autoLabel.appendChild(autoBox);
  autoLabel.appendChild(document.createTextNode("Read replies aloud"));
  toolbar.appendChild(autoLabel);

  var msgs = el("div", "albie2-msgs");
  msgs.setAttribute("aria-live", "polite");

  var scroller = el("div", "albie2-scroll");
  scroller.tabIndex = 0;
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", "Chat with Albie");
  scroller.appendChild(results);
  scroller.appendChild(msgs);
  banner.appendChild(toolbar);
  body.appendChild(banner);
  body.appendChild(chips);
  body.appendChild(searchForm);
  body.appendChild(scroller);

  var foot = el("form", "albie2-foot");
  var input = el("textarea");
  input.rows = 1;
  input.placeholder = "Ask Albie anything...";
  input.setAttribute("aria-label", "Message Albie");
  input.maxLength = 1000;
  var sendBtn = el("button", "albie2-send", "Send");
  sendBtn.type = "submit";
  foot.appendChild(input);
  foot.appendChild(sendBtn);

  panel.appendChild(body);
  panel.appendChild(foot);
  root.appendChild(panel);
  root.appendChild(launcher);

  function mount() { document.body.appendChild(root); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  // Pill cycles between the two invitations.
  var phrases = ["Ask Albie", "How can I help you?"];
  var pi = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(function () {
    if (panel.classList.contains("albie2-open")) return;
    pi = (pi + 1) % phrases.length;
    if (reduce) { pillText.textContent = phrases[pi]; return; }
    pill.classList.add("albie2-swap");
    setTimeout(function () { pillText.textContent = phrases[pi]; pill.classList.remove("albie2-swap"); }, 280);
  }, 3200);

  var greeted = false;
  var focusTimer = null;
  // One shared query for mobile keyboard handling, identical to the matching @media rule in albie-widget.css.
  var MOBILE_KEYBOARD_QUERY = "(max-width: 640px), (max-height: 500px) and (pointer: coarse), (pointer: coarse) and (max-width: 1024px)";
  var mobileQuery = window.matchMedia ? window.matchMedia(MOBILE_KEYBOARD_QUERY) : null;
  var coarseQuery = window.matchMedia ? window.matchMedia("(pointer: coarse)") : null;
  var vv = window.visualViewport || null;
  var restWidth = window.innerWidth;
  var restHeight = Math.max(window.innerHeight, vv ? vv.height : 0);
  var viewportFrame = 0;

  function isOpen() { return panel.classList.contains("albie2-open"); }
  function clearKeyboard() {
    panel.classList.remove("albie2-keyboard");
    root.classList.remove("albie2-keyboard-open");
    panel.style.removeProperty("--albie2-keyboard-bottom");
    panel.style.removeProperty("--albie2-keyboard-height");
  }
  function updateViewport() {
    if (viewportFrame) { window.cancelAnimationFrame(viewportFrame); viewportFrame = 0; }
    var width = window.innerWidth;
    var layoutHeight = window.innerHeight;
    var visibleHeight = vv ? vv.height : layoutHeight;
    if (Math.abs(width - restWidth) > 60) {
      restWidth = width;
      restHeight = Math.max(layoutHeight, visibleHeight);
    }
    if (vv && vv.scale && Math.abs(vv.scale - 1) > 0.05) { clearKeyboard(); return; }
    var mobile = !!(mobileQuery && mobileQuery.matches);
    if (!isOpen() || !mobile) {
      clearKeyboard();
      restHeight = Math.max(layoutHeight, visibleHeight);
      return;
    }
    if (visibleHeight > restHeight || layoutHeight > restHeight) restHeight = Math.max(layoutHeight, visibleHeight);
    var active = document.activeElement;
    var editing = active === input || active === searchInput;
    var wasKeyboard = panel.classList.contains("albie2-keyboard");
    var shrunk = restHeight - visibleHeight > 140;
    if (!(shrunk && (editing || wasKeyboard))) {
      clearKeyboard();
      if (!shrunk && !editing) restHeight = Math.max(layoutHeight, visibleHeight);
      return;
    }
    var offsetTop = vv ? Math.max(0, vv.offsetTop) : 0;
    var below = Math.max(0, layoutHeight - (offsetTop + visibleHeight));
    var height = Math.max(120, Math.floor(visibleHeight - 24));
    panel.style.setProperty("--albie2-keyboard-bottom", Math.round(below + 8) + "px");
    panel.style.setProperty("--albie2-keyboard-height", height + "px");
    panel.classList.add("albie2-keyboard");
    root.classList.add("albie2-keyboard-open");
    if (active === input) scroller.scrollTop = scroller.scrollHeight;
  }
  function scheduleViewport() {
    if (!viewportFrame) viewportFrame = window.requestAnimationFrame(updateViewport);
  }
  if (vv) {
    vv.addEventListener("resize", scheduleViewport);
    vv.addEventListener("scroll", scheduleViewport);
  }
  window.addEventListener("resize", scheduleViewport);
  window.addEventListener("orientationchange", function () {
    setTimeout(function () {
      restWidth = window.innerWidth;
      restHeight = Math.max(window.innerHeight, vv ? vv.height : 0);
      clearKeyboard();
      scheduleViewport();
    }, 200);
  });
  panel.addEventListener("focusin", scheduleViewport);
  panel.addEventListener("focusout", function () { setTimeout(scheduleViewport, 150); });

  function openPanel() {
    clearTimeout(focusTimer);
    panel.classList.add("albie2-open");
    root.classList.add("albie2-is-open");
    avatarBtn.setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      addAlbie("Hello, friend! I am Albie. Ask me anything and I will make it simple.");
      scroller.scrollTop = 0;
    }
    updateViewport();
    checkVoiceStatus(false);
    focusTimer = setTimeout(function () {
      if (!isOpen()) return;
      if (coarseQuery && coarseQuery.matches) panel.focus({ preventScroll: true });
      else input.focus({ preventScroll: true });
    }, 80);
  }
  function closePanel(focusBack) {
    clearTimeout(focusTimer);
    panel.classList.remove("albie2-open");
    root.classList.remove("albie2-is-open");
    clearKeyboard();
    avatarBtn.setAttribute("aria-expanded", "false");
    stopAudio();
    if (focusBack !== false) avatarBtn.focus({ preventScroll: true });
  }
  avatarBtn.addEventListener("click", function () {
    if (isOpen()) closePanel(true);
    else openPanel();
  });
  pill.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", function () { closePanel(true); });
  minBtn.addEventListener("click", function () { closePanel(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) { e.stopPropagation(); closePanel(true); }
  }, true);

  // ---------- Chat ----------
  var history = [];
  var busy = false;

  function scrollDown() { scroller.scrollTop = scroller.scrollHeight; }

  function addUser(text) {
    var m = el("div", "albie2-msg albie2-msg-user", text);
    msgs.appendChild(m);
    scrollDown();
  }
  function addAlbie(text) {
    var row = el("div", "albie2-msg-row");
    var m = el("div", "albie2-msg albie2-msg-albie", text);
    var speak = el("button", "albie2-speak", "Read aloud");
    speak.type = "button";
    speak.setAttribute("aria-pressed", "false");
    speak.addEventListener("click", function () {
      if (speak.getAttribute("aria-pressed") === "true") { stopAudio(); return; }
      speakAloud(text, speak, true);
    });
    m.appendChild(speak);
    row.appendChild(m);
    msgs.appendChild(row);
    scrollDown();
    if (msgs.children.length > 1) {
      var previous = row.previousElementSibling;
      var anchor = previous && previous.classList.contains("albie2-msg-user") ? previous : row;
      var top = anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      if (top < 0) scroller.scrollTop += top - 6;
    }
    return speak;
  }
  function addTyping() {
    var m = el("div", "albie2-msg albie2-msg-albie");
    var t = el("span", "albie2-typing");
    t.appendChild(el("i")); t.appendChild(el("i")); t.appendChild(el("i"));
    m.appendChild(t);
    m.setAttribute("aria-label", "Albie is thinking");
    msgs.appendChild(m);
    scrollDown();
    return m;
  }

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    if (autoBox.checked) unlockForSpeech(!serverVoiceUsable());
    busy = true;
    sendBtn.disabled = true;
    if (searchInput.value) {
      searchInput.value = "";
      renderResults("");
    }
    addUser(text);
    input.value = "";
    var typing = addTyping();
    fetch(apiBase + "/api/albie/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history: history.slice(-8), site: isWebsite ? "website" : site })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      typing.remove();
      var reply = res.ok && res.j && typeof res.j.reply === "string" && res.j.reply.trim()
        ? res.j.reply.trim()
        : "Oops, my circuits hiccuped for a second. Give me another try in a moment!";
      history.push({ role: "user", content: text });
      history.push({ role: "assistant", content: reply });
      var speak = addAlbie(reply);
      if (res.ok && autoBox.checked) speakAloud(reply, speak);
    }).catch(function () {
      typing.remove();
      addAlbie("Oops, I could not reach my brain just now. Check your connection and try again!");
    }).then(function () {
      busy = false;
      sendBtn.disabled = false;
    });
  }
  foot.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });

  // ---------- Voice: original Albie voice, fast chunked start, iOS Safari unlock ----------
  var SILENT_WAV_B64 = "UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
  var FIRST_CHUNK_TIMEOUT_MS = 4500;
  var FIRST_CHUNK_HEALTHY_TIMEOUT_MS = 7000;
  var NEXT_CHUNK_TIMEOUT_MS = 6500;
  var STATUS_RETRY_MS = 60000;
  var STATUS_RECHECK_MS = 300000;
  var STATUS_TIMEOUT_MS = 20000;
  var SPEECH_PENDING_RESET_MS = 4000;
  var sharedAudio = null;
  var silentUrl = null;
  var audioUnlocked = false;
  var audioUnlocking = false;
  var currentSpeak = null;
  var currentPlayId = 0;
  var activeUrls = [];
  var activeControllers = [];
  var serverSkipUntil = 0;
  var noticeTimer = null;
  // Server voice status: "unknown" until the status check answers, then "available" or "unavailable".
  var voiceStatus = "unknown";
  var voiceStatusAt = 0;
  var voiceStatusPending = false;
  var voiceStatusRetryTimer = null;
  var speechUnlocked = false;
  var speechPriming = false;

  // Silent clip as a blob: URL, which media-src 'self' blob: allows (a data: URI is blocked by the CSP).
  function getSilentUrl() {
    if (silentUrl) return silentUrl;
    try {
      var bin = window.atob(SILENT_WAV_B64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      silentUrl = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
    } catch (e) {
      silentUrl = null;
    }
    return silentUrl;
  }

  function ensureAudioElement() {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.preload = "auto";
      sharedAudio.setAttribute("playsinline", "");
      sharedAudio.setAttribute("webkit-playsinline", "");
    }
    return sharedAudio;
  }

  function isSilentSource(a) {
    if (!silentUrl) return false;
    var cur = a.currentSrc || a.src || "";
    return cur === silentUrl;
  }

  // Call inside a user gesture (tap on Read aloud, submit, ticking Read replies aloud).
  function unlockAudio() {
    var a = ensureAudioElement();
    if (!audioUnlocked && !audioUnlocking) {
      var silent = getSilentUrl();
      if (silent) {
        audioUnlocking = true;
        try {
          a.muted = true;
          a.src = silent;
          var p = a.play();
          if (p && typeof p.then === "function") {
            p.then(function () {
              audioUnlocking = false;
              audioUnlocked = true;
              // Never pause here: the silent clip's play() can settle after real audio has
              // taken over the element, and pausing then would stop Albie mid-sentence.
              if (isSilentSource(a)) a.muted = false;
            }).catch(function () {
              // Let the next gesture try again.
              audioUnlocking = false;
              audioUnlocked = false;
              if (isSilentSource(a)) a.muted = false;
            });
          } else {
            audioUnlocking = false;
            audioUnlocked = true;
            a.muted = false;
          }
        } catch (e) {
          audioUnlocking = false;
          audioUnlocked = false;
          a.muted = false;
        }
      }
    }
  }

  function speechBusy() {
    var s = window.speechSynthesis;
    return !!(s && (s.speaking || s.pending));
  }

  // iOS only allows speechSynthesis.speak() later if speak() was first called inside a gesture.
  // A near-silent utterance inside the gesture unlocks it. getVoices() does not.
  function primeSpeech() {
    var s = window.speechSynthesis;
    if (!s || typeof SpeechSynthesisUtterance === "undefined") return;
    if (speechUnlocked || speechPriming || speechBusy()) return;
    try {
      var u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      primeUtterance = u;
      speechPriming = true;
      u.onstart = function () { speechUnlocked = true; };
      u.onend = function () { speechUnlocked = true; speechPriming = false; if (primeUtterance === u) primeUtterance = null; };
      u.onerror = function () { speechPriming = false; if (primeUtterance === u) primeUtterance = null; };
      s.speak(u);
      setTimeout(function () { speechPriming = false; }, 1500);
    } catch (e) {
      speechPriming = false;
    }
  }
  var primeUtterance = null;

  function unlockForSpeech(willSpeakNow) {
    unlockAudio();
    // When browser speech starts inside this same gesture, that utterance unlocks speech itself.
    if (!willSpeakNow) primeSpeech();
  }

  function serverVoiceUsable() {
    return voiceStatus === "available" && Date.now() >= serverSkipUntil;
  }

  function scheduleStatusRetry(delay) {
    if (voiceStatusRetryTimer) clearTimeout(voiceStatusRetryTimer);
    voiceStatusRetryTimer = setTimeout(function () {
      voiceStatusRetryTimer = null;
      if (isOpen()) checkVoiceStatus(true);
    }, delay);
  }

  // Cheap read-only status check. Spends no credits. Also wakes a sleeping server when
  // Albie is opened from the static website. Never blocks the UI.
  function checkVoiceStatus(force) {
    if (voiceStatusPending) return;
    var age = Date.now() - voiceStatusAt;
    if (!force && voiceStatus !== "unknown" && age < (voiceStatus === "available" ? STATUS_RECHECK_MS : STATUS_RETRY_MS)) return;
    voiceStatusPending = true;
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, STATUS_TIMEOUT_MS) : null;
    var opts = { method: "GET", cache: "no-store" };
    if (ctrl) opts.signal = ctrl.signal;
    fetch(apiBase + "/api/albie/voice", opts).then(function (r) {
      if (r.status === 404 || r.status === 405) return { legacy: true };
      if (!r.ok) return null; // 429 or a server error: keep what we knew and retry later
      return r.json().catch(function () { return null; });
    }).then(function (j) {
      if (timer) clearTimeout(timer);
      voiceStatusPending = false;
      if (j && j.legacy) {
        // Older server without the status route: behave as before and try the server voice.
        voiceStatus = "available";
        voiceStatusAt = Date.now();
        return;
      }
      if (j && typeof j.available === "boolean") {
        voiceStatus = j.available ? "available" : "unavailable";
        voiceStatusAt = Date.now();
        if (j.available) serverSkipUntil = 0;
        if (!j.available) scheduleStatusRetry(STATUS_RETRY_MS);
        return;
      }
      scheduleStatusRetry(STATUS_RETRY_MS);
    }).catch(function () {
      if (timer) clearTimeout(timer);
      voiceStatusPending = false;
      // Network blip: keep the previous answer and retry later.
      scheduleStatusRetry(STATUS_RETRY_MS);
    });
  }

  function markServerUnavailable() {
    voiceStatus = "unavailable";
    voiceStatusAt = Date.now();
    scheduleStatusRetry(STATUS_RETRY_MS);
  }

  function splitAtBoundary(str, limit) {
    if (str.length <= limit) return [str, ""];
    var slice = str.slice(0, limit + 1);
    var minClause = Math.floor(limit * 0.35);
    for (var i = slice.length - 1; i >= minClause; i--) {
      var ch = slice.charAt(i);
      if (ch === "," || ch === ";" || ch === ":") {
        return [str.slice(0, i + 1).trim(), str.slice(i + 1).trim()];
      }
    }
    var space = slice.lastIndexOf(" ");
    if (space >= minClause) return [str.slice(0, space).trim(), str.slice(space + 1).trim()];
    return [str.slice(0, limit).trim(), str.slice(limit).trim()];
  }

  function splitSpeechChunks(raw) {
    var cleaned = String(raw || "").replace(/\s+/g, " ").trim().slice(0, 1200);
    if (!cleaned) return [];
    var firstMax = 160;
    var nextMax = 320;
    var maxChunks = 4;
    if (cleaned.length <= firstMax) return [cleaned];
    var matches = cleaned.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [cleaned];
    var sentences = [];
    for (var s = 0; s < matches.length; s++) {
      var trimmed = matches[s].trim();
      if (trimmed) sentences.push(trimmed);
    }
    if (!sentences.length) return [cleaned];
    var chunks = [];
    var idx = 0;
    if (sentences[0].length <= firstMax) {
      chunks.push(sentences[0]);
      idx = 1;
    } else {
      var split = splitAtBoundary(sentences[0], firstMax);
      chunks.push(split[0]);
      if (split[1]) sentences[0] = split[1];
      else idx = 1;
    }
    while (idx < sentences.length) {
      if (chunks.length === maxChunks - 1) {
        var rest = sentences.slice(idx).join(" ").trim();
        if (rest) chunks.push(rest);
        break;
      }
      var cur = sentences[idx++];
      while (idx < sentences.length && cur.length + 1 + sentences[idx].length <= nextMax) {
        cur += " " + sentences[idx++];
      }
      chunks.push(cur);
    }
    return chunks;
  }

  function revokeUrls() {
    for (var i = 0; i < activeUrls.length; i++) {
      try { URL.revokeObjectURL(activeUrls[i]); } catch (e) {}
    }
    activeUrls = [];
  }

  function abortRequests() {
    for (var i = 0; i < activeControllers.length; i++) {
      try { activeControllers[i].abort(); } catch (e) {}
    }
    activeControllers = [];
  }

  function setBtnLoading(btn) {
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("data-state", "loading");
    btn.textContent = "Getting ready...";
  }

  function setBtnPlaying(btn) {
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("data-state", "playing");
    btn.textContent = "Stop";
  }

  function resetSpeak(playId) {
    if (typeof playId === "number" && playId !== currentPlayId) return;
    if (noticeTimer) { clearTimeout(noticeTimer); noticeTimer = null; }
    if (currentSpeak) {
      currentSpeak.setAttribute("aria-pressed", "false");
      currentSpeak.removeAttribute("data-state");
      currentSpeak.textContent = "Read aloud";
    }
    currentSpeak = null;
  }

  function showUnavailable(btn, playId) {
    if (playId !== currentPlayId) return;
    if (noticeTimer) clearTimeout(noticeTimer);
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("data-state", "error");
    btn.textContent = "Voice unavailable";
    noticeTimer = setTimeout(function () {
      if (btn.getAttribute("data-state") === "error") {
        btn.removeAttribute("data-state");
        btn.textContent = "Read aloud";
      }
      if (currentSpeak === btn) currentSpeak = null;
      noticeTimer = null;
    }, 2600);
  }

  function cancelSpeechIfBusy() {
    // cancel() right before speak() while nothing is speaking can drop the next utterance on iOS.
    if (speechBusy()) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function stopAudio() {
    currentPlayId += 1;
    abortRequests();
    if (sharedAudio) {
      try {
        sharedAudio.onplaying = null;
        sharedAudio.onended = null;
        sharedAudio.onerror = null;
        sharedAudio.pause();
      } catch (e) {}
    }
    revokeUrls();
    cancelSpeechIfBusy();
    resetSpeak();
  }

  function browserSpeak(text, btn, playId) {
    if (playId !== currentPlayId) return;
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") { showUnavailable(btn, playId); return; }
    var s = window.speechSynthesis;
    // If only our silent priming utterance is queued, leave it: it ends at once and keeps the iOS unlock.
    var onlyPriming = speechPriming && !s.speaking;
    if (!onlyPriming) cancelSpeechIfBusy();
    var u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98;
    u.pitch = 1.05;
    var voices = [];
    try { voices = s.getVoices() || []; } catch (e) {}
    var pick = voices.filter(function (v) { return /en[-_]GB/i.test(v.lang); })[0] || voices.filter(function (v) { return /^en/i.test(v.lang); })[0];
    if (pick) u.voice = pick;
    var started = false;
    var guard = null;
    var pendingGuard = null;
    function clearGuards() {
      if (guard) { clearTimeout(guard); guard = null; }
      if (pendingGuard) { clearTimeout(pendingGuard); pendingGuard = null; }
    }
    guard = setTimeout(function () {
      guard = null;
      if (playId !== currentPlayId) return;
      if (s.speaking) {
        started = true;
        speechUnlocked = true;
        setBtnPlaying(btn);
      } else if (!started && !s.pending) {
        showUnavailable(btn, playId);
      }
    }, 1500);
    // Still queued but never started: reset instead of leaving the button stuck.
    pendingGuard = setTimeout(function () {
      pendingGuard = null;
      if (playId !== currentPlayId || started) return;
      if (s.speaking) { started = true; setBtnPlaying(btn); return; }
      try { s.cancel(); } catch (e) {}
      showUnavailable(btn, playId);
    }, SPEECH_PENDING_RESET_MS);
    u.onstart = function () {
      if (playId !== currentPlayId) return;
      started = true;
      speechUnlocked = true;
      clearGuards();
      setBtnPlaying(btn);
    };
    u.onend = function () {
      clearGuards();
      resetSpeak(playId);
    };
    u.onerror = function (ev) {
      clearGuards();
      if (playId !== currentPlayId) return;
      var code = ev && ev.error;
      // "interrupted" or "canceled" comes from our own cancel() or a replacement utterance.
      if (code === "interrupted" || code === "canceled") { resetSpeak(playId); return; }
      if (!started) showUnavailable(btn, playId);
      else resetSpeak(playId);
    };
    try {
      s.speak(u);
    } catch (e) {
      clearGuards();
      showUnavailable(btn, playId);
    }
  }

  function fetchVoiceChunk(chunkText, timeoutMs) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    if (ctrl) activeControllers.push(ctrl);
    var timedOut = false;
    var timer = ctrl ? setTimeout(function () { timedOut = true; ctrl.abort(); }, timeoutMs) : null;
    return fetch(apiBase + "/api/albie/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chunkText }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      var type = r.headers.get("content-type") || "";
      if (!r.ok || type.indexOf("audio") === -1) {
        var statusReason = r.headers.get("x-albie-voice-status") || (r.status === 503 ? "unavailable" : "http_" + r.status);
        var err = new Error(statusReason);
        err.voiceReason = statusReason;
        err.httpStatus = r.status;
        throw err;
      }
      return r.blob();
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      if (timedOut) {
        var tErr = new Error("timeout");
        tErr.voiceReason = "timeout";
        throw tErr;
      }
      throw err;
    });
  }

  function playAudioBlob(blob, btn, playId, onEnded, onError) {
    if (playId !== currentPlayId) return;
    var a = ensureAudioElement();
    var url = URL.createObjectURL(blob);
    activeUrls.push(url);
    var failed = false;
    function fail() {
      // onerror and a rejected play() can both fire for one failure: fall back only once.
      if (failed || playId !== currentPlayId) return;
      failed = true;
      onError();
    }
    function isOurs() {
      var cur = a.currentSrc || a.src || "";
      return cur === url;
    }
    a.onplaying = function () {
      if (playId !== currentPlayId) return;
      setBtnPlaying(btn);
    };
    a.onended = function () {
      if (playId !== currentPlayId || !isOurs()) return;
      onEnded();
    };
    a.onerror = function () {
      if (!isOurs()) return;
      fail();
    };
    a.muted = false;
    a.src = url;
    var p = a.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        if (playId === currentPlayId) setBtnPlaying(btn);
      }).catch(function (e) {
        // AbortError means this play was replaced by a newer source or a pause, not a failure.
        if (e && e.name === "AbortError") return;
        if (!isOurs()) return;
        fail();
      });
    }
  }

  // Starts playback of text. When called inside a tap and the server voice is not known
  // to be available, browser speech starts synchronously inside that gesture.
  function speakAloud(text, btn, fromTap) {
    stopAudio();
    if (fromTap === true) unlockForSpeech(!serverVoiceUsable());
    var myId = currentPlayId;
    currentSpeak = btn;
    var fullText = String(text || "").replace(/\s+/g, " ").trim().slice(0, 1200);
    if (!fullText) { resetSpeak(myId); return; }

    if (!serverVoiceUsable()) {
      if (voiceStatus !== "available") checkVoiceStatus(false);
      setBtnLoading(btn);
      browserSpeak(fullText, btn, myId);
      return;
    }

    setBtnLoading(btn);
    var chunks = splitSpeechChunks(fullText);
    if (!chunks.length) { resetSpeak(myId); return; }
    // Give a healthy server a little longer for the first chunk, so a slow start does not
    // swap Albie's own voice for the browser voice.
    var firstTimeout = voiceStatus === "available" ? FIRST_CHUNK_HEALTHY_TIMEOUT_MS : FIRST_CHUNK_TIMEOUT_MS;

    var prefetched = {};
    function prefetchIndex(idx) {
      if (idx >= chunks.length || prefetched[idx]) return;
      prefetched[idx] = fetchVoiceChunk(chunks[idx], NEXT_CHUNK_TIMEOUT_MS).catch(function () { return null; });
    }

    function fallbackFrom(idx) {
      if (idx === 0) browserSpeak(fullText, btn, myId);
      else browserSpeak(chunks.slice(idx).join(" "), btn, myId);
    }

    function playFromIndex(idx, blobPromise) {
      blobPromise.then(function (blob) {
        if (myId !== currentPlayId) return;
        if (!blob) { fallbackFrom(idx); return; }
        if (idx + 1 < chunks.length) prefetchIndex(idx + 1);
        playAudioBlob(
          blob,
          btn,
          myId,
          function () {
            if (idx + 1 < chunks.length) {
              var nextPromise = prefetched[idx + 1] || fetchVoiceChunk(chunks[idx + 1], NEXT_CHUNK_TIMEOUT_MS).catch(function () { return null; });
              playFromIndex(idx + 1, nextPromise);
            } else {
              revokeUrls();
              resetSpeak(myId);
            }
          },
          function () { fallbackFrom(idx); }
        );
      });
    }

    fetchVoiceChunk(chunks[0], firstTimeout).then(function (firstBlob) {
      if (myId !== currentPlayId) return;
      playFromIndex(0, Promise.resolve(firstBlob));
    }).catch(function (err) {
      if (myId !== currentPlayId) return;
      var reason = (err && err.voiceReason) || "network";
      var status = err && err.httpStatus;
      if (reason === "quota_exceeded" || reason === "circuit_open" || reason === "not_configured") {
        markServerUnavailable();
      } else if (status === 429 || reason === "http_429") {
        // Rate limited for a moment: use browser speech this time, try the server again next time.
      } else if (reason === "timeout") {
        serverSkipUntil = Date.now() + 15000;
      } else if (reason === "network" || reason === "upstream_error" || reason === "unavailable") {
        // One blip or upstream hiccup: skip the server briefly only.
        serverSkipUntil = Date.now() + 10000;
      } else {
        serverSkipUntil = Date.now() + 10000;
      }
      browserSpeak(fullText, btn, myId);
    });
  }
})();
