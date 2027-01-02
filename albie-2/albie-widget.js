/* Ask Albie 2.0: a friendly science-wizard AI buddy for people new to AI.
   Shared widget for DALI One, DALI Two and DALI Three. No dependencies, no inline HTML injection.
   Website copy for www.dali-ai.co.uk: adds the website site map and calls the DALI One Ask Albie 2.0 API. */
(function () {
  "use strict";
  if (window.__albie2Loaded) return;
  window.__albie2Loaded = true;

  var script = document.currentScript;
  var site = (script && script.getAttribute("data-albie-site")) || detectSite();
  var stormTheme = !!(script && script.getAttribute("data-albie-theme") === "storm");
  var chalkBoard = !stormTheme && !!(script && script.getAttribute("data-albie-board") === "chalk");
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
      { label: "DALI Three: Architecting", detail: "The Foundations Are Being Engineered.", words: ["dali three", "three"], run: function () { location.href = "/products/dali-three/"; return true; } }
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
    { label: "DALI Two", words: ["dali two", "two", "consensus", "multi ai", "compare"], run: goTo("/products/dali-two/") },
    { label: "DALI Three: Architecting", detail: "The Foundations Are Being Engineered.", words: ["dali three", "three", "architecting"], run: goTo("/products/dali-three/") },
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
  if (chalkBoard) root.setAttribute("data-albie-board", "chalk");
  if (stormTheme) {
    root.setAttribute("data-albie-theme", "storm");
    var calmStorm = el("div", "albie2-calm-storm");
    calmStorm.setAttribute("aria-hidden", "true");
    root.appendChild(calmStorm);
    var stormLive = el("div", "albie2-storm-live");
    stormLive.setAttribute("aria-hidden", "true");
    ["albie2-storm-sunny", "albie2-storm-base", "albie2-storm-drift", "albie2-storm-flash"].forEach(function (cls) {
      var layer = el("div", cls);
      stormLive.appendChild(layer);
    });
    root.insertBefore(stormLive, root.firstChild);
  }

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
      b.appendChild(el("small", null, p.detail || "Take me there"));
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
  function syncReplay() {
    replayBtn.hidden = !introSkipped();
    banner.classList.toggle("albie2-banner-replay", !replayBtn.hidden);
  }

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
  // Dark fill used while the window grows out of, or collapses back into, the launcher icon.
  // It sits behind the panel so the dark shape can also show below the panel, around the icon.
  var fillEl = el("div", "albie2-fill");
  fillEl.setAttribute("aria-hidden", "true");
  // Outline used by the opening and closing animation. Decorative only. An SVG stroke keeps an
  // even width and crisp rounded corners at every size, because nothing is scaled.
  var SVGNS = "http://www.w3.org/2000/svg";
  var shellEl = document.createElementNS(SVGNS, "svg");
  shellEl.setAttribute("class", "albie2-shell");
  shellEl.setAttribute("aria-hidden", "true");
  shellEl.setAttribute("focusable", "false");
  function shellRect(cls) {
    var r = document.createElementNS(SVGNS, "rect");
    r.setAttribute("class", cls);
    shellEl.appendChild(r);
    return r;
  }
  var glowRect = shellRect("albie2-shell-glow");
  var pinkRect = shellRect("albie2-shell-pink");
  var lineRect = shellRect("albie2-shell-line");
  // Single 2D canvas overlay for the laser-beam, orbiting-planet and holographic opening show.
  var fxCanvas = el("canvas", "albie2-fx");
  fxCanvas.setAttribute("aria-hidden", "true");
  root.appendChild(fillEl);
  root.appendChild(panel);
  root.appendChild(launcher);
  root.appendChild(shellEl);
  root.appendChild(fxCanvas);

  // Skip Animation: a real button above the opening overlay, in both themes.
  var SKIP_KEY = "albie_skip_intro";
  function introSkipped() {
    try { return window.localStorage.getItem(SKIP_KEY) === "1"; } catch (e) { return false; }
  }
  function rememberIntroSkip(on) {
    try {
      if (on) window.localStorage.setItem(SKIP_KEY, "1");
      else window.localStorage.removeItem(SKIP_KEY);
    } catch (e) {}
  }
  var skipBtn = el("button", "albie2-skip", "Skip Animation");
  skipBtn.type = "button";
  skipBtn.setAttribute("aria-label", "Skip Animation");
  skipBtn.hidden = true;
  root.appendChild(skipBtn);
  // Close Albie: vivid red X at the top-right during the opening, opposite Skip Animation.
  var closeIntroBtn = el("button", "albie2-intro-close");
  closeIntroBtn.type = "button";
  closeIntroBtn.setAttribute("aria-label", "Close Albie");
  closeIntroBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  closeIntroBtn.hidden = true;
  root.appendChild(closeIntroBtn);
  var replayBtn = el("button", "albie2-replay", "Replay Intro");
  replayBtn.type = "button";
  replayBtn.setAttribute("aria-label", "Replay Intro");
  replayBtn.hidden = true;
  toolbar.insertBefore(replayBtn, toolbar.firstChild);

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


  // Motion state: "closed", "opening", "open" or "closing".
  // The panel counts as open while it is opening, and as closed while it is rushing away.
  var motion = "closed";
  var motionTimer = null;
  var motionAnims = [];
  var skipGuard = false;
  var skipGuardTimer = null;
  var INTRO_MS = 4700;
  // Lingering firework embers and perimeter ripples after the opening settles.
  var fxShowDone = false;
  var fxLingerFrame = 0;
  var fxLinger = null;
  function stopFxLinger() {
    if (fxLingerFrame) { window.cancelAnimationFrame(fxLingerFrame); fxLingerFrame = 0; }
    fxLinger = null;
  }
  var CLOSE_MS = 480;
  var FADE_MS = 180;
  function isOpen() { return motion === "opening" || motion === "open"; }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function canAnimate() { return typeof panel.animate === "function" && !reducedMotion(); }
  var releaseDarkLayers = null;
  function stopMotionAnims() {
    stopShapeLoop();
    if (releaseDarkLayers) {
      var release = releaseDarkLayers;
      releaseDarkLayers = null;
      release();
    }
    for (var i = 0; i < motionAnims.length; i++) { try { motionAnims[i].cancel(); } catch (e) {} }
    motionAnims = [];
  }
  function setPartsInert(on) {
    var parts = [head, body, foot];
    for (var i = 0; i < parts.length; i++) {
      if (on) parts[i].setAttribute("inert", ""); else parts[i].removeAttribute("inert");
    }
  }
  // One rounded rectangle in viewport coordinates describes the window shape at every moment.
  // The dark fill (clip on the panel and on the fill layer) and the SVG outline are both drawn
  // from this same rectangle in the same frame, so the glow always sits on the window's edge.
  var motionFrame = 0;
  function stopShapeLoop() {
    if (motionFrame) { window.cancelAnimationFrame(motionFrame); motionFrame = 0; }
  }
  function clearShapeStyles() {
    panel.style.removeProperty("clip-path");
    panel.style.removeProperty("-webkit-clip-path");
    fillEl.style.removeProperty("clip-path");
    fillEl.style.removeProperty("-webkit-clip-path");
  }
  function shapeGeometry() {
    var pr = panel.getBoundingClientRect();
    var ir = avatarBtn.getBoundingClientRect();
    var hidden = !(ir.width > 0 && ir.height > 0) || getComputedStyle(launcher).visibility === "hidden";
    var icon;
    if (hidden) {
      icon = { l: pr.right - 52, t: pr.bottom + 4, r: pr.right, b: pr.bottom + 56 };
    } else {
      // Start just outside the icon's bright ring, so the outline is seen leaving the icon.
      icon = { l: ir.left - 3, t: ir.top - 3, r: ir.right + 3, b: ir.bottom + 3 };
    }
    var radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 20;
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      icon: icon,
      full: { l: pr.left, t: pr.top, r: pr.right, b: pr.bottom, rad: radius },
      panel: pr,
      iconCx: (icon.l + icon.r) / 2,
      iconCy: (icon.t + icon.b) / 2
    };
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { return t * t * t; }
  // p = 0: circle around the icon. p = 1: the full window. Every edge follows one shared,
  // gentle progress curve (smootherstep: it starts and stops with zero speed and zero
  // acceleration), so there are no abrupt speed changes. The bottom edge settles onto the
  // window's bottom a little earlier, so the shape rises out of the icon and grows upward and
  // across into the full panel. Corner radius eases from a circle to the window's corners.
  function smoother(t) { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); }
  function shapeAt(g, p) {
    var ic = g.icon, f = g.full;
    var e = smoother(p);
    var s = {
      l: lerp(ic.l, f.l, e),
      r: lerp(ic.r, f.r, e),
      t: lerp(ic.t, f.t, smoother(clamp01((p - 0.03) / 0.97))),
      b: lerp(ic.b, f.b, smoother(clamp01(p / 0.7)))
    };
    var w = s.r - s.l, h = s.b - s.t;
    var pr = smoother(clamp01((p - 0.1) / 0.8));
    s.rad = Math.min(lerp(Math.min(ic.r - ic.l, ic.b - ic.t) / 2, f.rad, pr), w / 2, h / 2);
    return s;
  }
  function insetFor(s, box) {
    function px(n) { return n.toFixed(2) + "px"; }
    return "inset(" + px(s.t - box.top) + " " + px(box.right - s.r) + " " + px(box.bottom - s.b) + " " + px(s.l - box.left) + " round " + px(Math.max(0, s.rad)) + ")";
  }
  function setClip(node, value) {
    node.style.setProperty("-webkit-clip-path", value);
    node.style.setProperty("clip-path", value);
  }
  function setRect(rect, s, k) {
    rect.setAttribute("x", (s.l - k).toFixed(2));
    rect.setAttribute("y", (s.t - k).toFixed(2));
    rect.setAttribute("width", Math.max(0, s.r - s.l + 2 * k).toFixed(2));
    rect.setAttribute("height", Math.max(0, s.b - s.t + 2 * k).toFixed(2));
    rect.setAttribute("rx", Math.max(0, s.rad + k).toFixed(2));
    rect.setAttribute("ry", Math.max(0, s.rad + k).toFixed(2));
  }
  // Draw one frame: fill and outline from the same shape. Viewport size comes from the
  // geometry captured at the start, so the frame loop never reads layout.
  // look = 0: the bright animated outline. look = 1: the panel's own settled border
  // (1px cyan at 70% with a faint pink outer ring), so the handoff to the settled panel is seamless.
  var lastClip = "", lastFillClip = "", lastView = "";
  function resetDrawCache() { lastClip = ""; lastFillClip = ""; lastView = ""; }
  function drawShape(g, s, fillOpacity, lineOpacity, look) {
    var view = "0 0 " + g.vw + " " + g.vh;
    if (view !== lastView) { shellEl.setAttribute("viewBox", view); lastView = view; }
    var clip = insetFor(s, g.panel);
    if (clip !== lastClip) { setClip(panel, clip); lastClip = clip; }
    var fillClip = insetFor(s, { top: 0, left: 0, right: g.vw, bottom: g.vh });
    if (fillClip !== lastFillClip) { setClip(fillEl, fillClip); lastFillClip = fillClip; }
    fillEl.style.opacity = fillOpacity.toFixed(3);
    var m = look || 0;
    setRect(glowRect, s, 1.5 * (1 - m));
    setRect(pinkRect, s, 1.5 - 0.5 * m);
    setRect(lineRect, s, -0.5 * m);
    glowRect.style.opacity = (0.38 * (1 - m)).toFixed(3);
    pinkRect.style.opacity = lerp(0.7, 0.18, m).toFixed(3);
    lineRect.style.strokeWidth = lerp(2.5, 1, m).toFixed(2) + "px";
    lineRect.style.opacity = lerp(1, 0.7, m).toFixed(2);
    shellEl.style.opacity = lineOpacity.toFixed(3);
  }
  function runShapeLoop(step) {
    stopShapeLoop();
    var t0 = null;
    function frame(now) {
      if (t0 === null) t0 = now;
      var done = step(now - t0, now);
      if (done) { motionFrame = 0; return; }
      motionFrame = window.requestAnimationFrame(frame);
    }
    step(0, performance.now());
    motionFrame = window.requestAnimationFrame(frame);
  }
  function play(node, frames, opts) {
    try {
      var a = node.animate(frames, opts);
      motionAnims.push(a);
      return a;
    } catch (e) { return null; }
  }
  var EASE_OUT = "cubic-bezier(.22,.78,.28,1)";
  // Subtle sci-fi materialise: crisp slide and light settle, no harsh strobing.
  var POP = [
    { opacity: 0, transform: "translateY(8px) scale(.965)", offset: 0 },
    { opacity: 0.82, transform: "translateY(1px) scale(.996)", offset: 0.45 },
    { opacity: 0.68, transform: "translateY(0.5px) scale(.998)", offset: 0.56 },
    { opacity: 1, transform: "none", offset: 1 }
  ];
  var POP_MS = 280;
  var POP_SMOOTH = [
    { opacity: 0, transform: "translateY(10px) scale(.975)" },
    { opacity: 1, transform: "none" }
  ];

  function hideFxCanvas() {
    stopFxLinger();
    fxCanvas.classList.remove("albie2-fx-on");
    var ctx = fxCanvas.getContext && fxCanvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }

  // Build evenly spaced samples along one half of the rounded-rect perimeter (BR -> TL).
  // cw=true: bottom-right -> bottom -> bottom-left -> left -> top-left.
  // cw=false: bottom-right -> right -> top-right -> top -> top-left.
  function sampleHalfPerimeter(f, cw) {
    var r = Math.min(f.rad, (f.r - f.l) / 2, (f.b - f.t) / 2);
    var segs = [];
    function addArc(cx, cy, a0, a1) {
      segs.push({ kind: "arc", cx: cx, cy: cy, r: r, a0: a0, a1: a1, len: Math.abs(a1 - a0) * r });
    }
    function addLine(x0, y0, x1, y1) {
      segs.push({ kind: "line", x0: x0, y0: y0, x1: x1, y1: y1, len: Math.hypot(x1 - x0, y1 - y0) });
    }
    var PI = Math.PI;
    if (cw) {
      addArc(f.r - r, f.b - r, PI * 0.25, PI * 0.5);
      addLine(f.r - r, f.b, f.l + r, f.b);
      addArc(f.l + r, f.b - r, PI * 0.5, PI);
      addLine(f.l, f.b - r, f.l, f.t + r);
      addArc(f.l + r, f.t + r, PI, PI * 1.25);
    } else {
      addArc(f.r - r, f.b - r, PI * 0.25, 0);
      addLine(f.r, f.b - r, f.r, f.t + r);
      addArc(f.r - r, f.t + r, 0, -PI * 0.5);
      addLine(f.r - r, f.t, f.l + r, f.t);
      addArc(f.l + r, f.t + r, -PI * 0.5, -PI * 0.75);
    }
    var total = 0;
    for (var i = 0; i < segs.length; i++) total += segs[i].len;
    // Corner midpoint progress (segment 2 is the BL or TR corner arc).
    var cornerDist = segs[0].len + segs[1].len + segs[2].len * 0.5;
    var N = 150;
    var pts = [];
    for (var k = 0; k <= N; k++) {
      var d = (k / N) * total;
      var acc = 0, seg = segs[segs.length - 1], local = seg.len;
      for (var j = 0; j < segs.length; j++) {
        if (d <= acc + segs[j].len || j === segs.length - 1) {
          seg = segs[j]; local = Math.max(0, Math.min(seg.len, d - acc)); break;
        }
        acc += segs[j].len;
      }
      var u = seg.len > 0 ? local / seg.len : 0;
      var x, y, tx, ty;
      if (seg.kind === "line") {
        x = lerp(seg.x0, seg.x1, u); y = lerp(seg.y0, seg.y1, u);
        tx = (seg.x1 - seg.x0) / (seg.len || 1); ty = (seg.y1 - seg.y0) / (seg.len || 1);
      } else {
        var ang = lerp(seg.a0, seg.a1, u);
        var dir = seg.a1 >= seg.a0 ? 1 : -1;
        x = seg.cx + Math.cos(ang) * seg.r; y = seg.cy + Math.sin(ang) * seg.r;
        tx = -Math.sin(ang) * dir; ty = Math.cos(ang) * dir;
      }
      pts.push({ x: x, y: y, tx: tx, ty: ty, nx: -ty, ny: tx, s: d });
    }
    return { pts: pts, total: total, cornerP: cornerDist / total, cornerPt: pts[Math.round((cornerDist / total) * N)] };
  }

  function evalSampled(path, p) {
    var pts = path.pts, maxI = pts.length - 1;
    var idx = clamp01(p) * maxI;
    var i0 = Math.floor(idx), i1 = Math.min(maxI, i0 + 1), f = idx - i0;
    var a = pts[i0], b = pts[i1];
    return {
      x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f),
      tx: lerp(a.tx, b.tx, f), ty: lerp(a.ty, b.ty, f),
      nx: lerp(a.nx, b.nx, f), ny: lerp(a.ny, b.ny, f),
      s: lerp(a.s, b.s, f)
    };
  }

  function roundedRectPath(ctx, l, t, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(l + rr, t);
    ctx.lineTo(l + w - rr, t);
    ctx.arcTo(l + w, t, l + w, t + rr, rr);
    ctx.lineTo(l + w, t + h - rr);
    ctx.arcTo(l + w, t + h, l + w - rr, t + h, rr);
    ctx.lineTo(l + rr, t + h);
    ctx.arcTo(l, t + h, l, t + h - rr, rr);
    ctx.lineTo(l, t + rr);
    ctx.arcTo(l, t, l + rr, t, rr);
    ctx.closePath();
  }

  // ---------------------------------------------------------------------------
  // v6 opening show: deep-space veil, additive laser beams with orbiting planets,
  // big inward collision and a luminous holographic formation.
  // All glows are pre-rendered sprites drawn with drawImage (no shadowBlur, no
  // per-frame gradient creation in the loops).
  // ---------------------------------------------------------------------------
  var fxSprites = null;
  function makeSprite(size, paint) {
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var x = c.getContext("2d");
    paint(x, size / 2);
    return c;
  }
  function radialSprite(size, stops) {
    return makeSprite(size, function (x, h) {
      var gr = x.createRadialGradient(h, h, 0, h, h, h);
      for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
      x.fillStyle = gr;
      x.fillRect(0, 0, size, size);
    });
  }
  function ensureSprites() {
    if (fxSprites) return fxSprites;
    var S = {};
    // Wide saturated blooms.
    S.cyan = radialSprite(128, [[0, "rgba(190,250,255,0.95)"], [0.18, "rgba(0,226,255,0.62)"], [0.45, "rgba(0,150,255,0.24)"], [1, "rgba(0,90,255,0)"]]);
    S.magenta = radialSprite(128, [[0, "rgba(255,210,245,0.95)"], [0.18, "rgba(255,60,205,0.66)"], [0.45, "rgba(190,40,255,0.26)"], [1, "rgba(140,0,255,0)"]]);
    S.violet = radialSprite(128, [[0, "rgba(220,200,255,0.9)"], [0.2, "rgba(140,80,255,0.55)"], [0.5, "rgba(90,40,255,0.22)"], [1, "rgba(60,0,200,0)"]]);
    S.gold = radialSprite(128, [[0, "rgba(255,250,220,0.95)"], [0.2, "rgba(255,214,80,0.6)"], [0.5, "rgba(255,140,40,0.22)"], [1, "rgba(255,100,0,0)"]]);
    S.white = radialSprite(128, [[0, "rgba(255,255,255,1)"], [0.12, "rgba(255,255,255,0.85)"], [0.3, "rgba(210,240,255,0.35)"], [0.6, "rgba(150,210,255,0.1)"], [1, "rgba(120,200,255,0)"]]);
    // Starburst: white core with long diffraction spikes.
    S.star = makeSprite(256, function (x, h) {
      var gr = x.createRadialGradient(h, h, 0, h, h, h * 0.42);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.25, "rgba(200,245,255,0.55)");
      gr.addColorStop(1, "rgba(120,200,255,0)");
      x.fillStyle = gr;
      x.fillRect(0, 0, 256, 256);
      x.globalCompositeOperation = "lighter";
      for (var k = 0; k < 4; k++) {
        x.save();
        x.translate(h, h);
        x.rotate(k * Math.PI / 4);
        var len = k % 2 === 0 ? h : h * 0.62;
        var lg = x.createLinearGradient(-len, 0, len, 0);
        lg.addColorStop(0, "rgba(120,220,255,0)");
        lg.addColorStop(0.5, k % 2 === 0 ? "rgba(255,255,255,0.95)" : "rgba(255,150,230,0.8)");
        lg.addColorStop(1, "rgba(120,220,255,0)");
        x.fillStyle = lg;
        var wdt = k % 2 === 0 ? 2.2 : 1.6;
        x.beginPath();
        x.moveTo(-len, 0); x.lineTo(0, -wdt); x.lineTo(len, 0); x.lineTo(0, wdt);
        x.closePath();
        x.fill();
        x.restore();
      }
    });
    S.rain = [];
    for (var rgi = 0; rgi < RAIN_N; rgi++) {
      var hh = (rgi * 360 / RAIN_N).toFixed(1);
      var rStops = [[0, "hsla(" + hh + ",100%,62%,0.95)"], [0.25, "hsla(" + hh + ",100%,55%,0.6)"], [0.55, "hsla(" + hh + ",100%,50%,0.22)"], [1, "hsla(" + hh + ",100%,50%,0)"]];
      var big = radialSprite(128, rStops);
      if (!stormTheme) {
        big._sm = radialSprite(48, rStops);
        big._xs = radialSprite(24, rStops);
      }
      S.rain.push(big);
    }
    S.sun = radialSprite(128, [[0, "rgba(255,252,235,0.55)"], [0.35, "rgba(255,246,214,0.22)"], [1, "rgba(255,246,214,0)"]]);
    S.boltGlows = {};
    fxSprites = S;
    return S;
  }
  function stamp(ctx, spr, x, y, radius, alpha) {
    if (alpha <= 0.004 || radius <= 0.2) return;
    var src = (radius <= 11 && spr._xs) ? spr._xs : ((radius <= 24 && spr._sm) ? spr._sm : spr);
    ctx.globalAlpha = alpha > 1 ? 1 : alpha;
    ctx.drawImage(src, x - radius, y - radius, radius * 2, radius * 2);
  }

  // v7 rainbow: vivid spectral colour. Colours are precomputed strings (no per-frame allocation).
  var RAIN_N = 24;
  var RAIN = [], RAIN_SOFT = [];
  for (var ri = 0; ri < RAIN_N; ri++) {
    RAIN.push("hsl(" + (ri * 360 / RAIN_N).toFixed(1) + ",100%,56%)");
    RAIN_SOFT.push("hsl(" + (ri * 360 / RAIN_N).toFixed(1) + ",100%,68%)");
  }
  function rainIdx(h) { var i = Math.floor((((h % 360) + 360) % 360) / (360 / RAIN_N)); return i >= RAIN_N ? RAIN_N - 1 : i; }

  // v4: calm, weapon-free thinking Albie (thinking pose cut out of the pose sheet).
  var thinkArt = null;
  function loadThinkArt() {
    if (!thinkArt) {
      thinkArt = new Image();
      thinkArt.decoding = "async";
      thinkArt.src = base + "albie-2-think.webp";
      if (thinkArt.decode) thinkArt.decode().catch(function () {});
    }
    return thinkArt;
  }

  // Side-profile Albie aiming poses, packed in one atlas.
  var sideArt = null;
  function loadSideArt() {
    if (!sideArt) {
      sideArt = new Image();
      sideArt.decoding = "async";
      sideArt.src = base + "albie-2-side.webp";
      if (sideArt.decode) sideArt.decode().catch(function () {});
    }
    return sideArt;
  }

  // DALI Two storm theme assets are never requested by the default dark theme.
  var stormSky = null, stormClouds = null, sunnySky = null;
  // Sunny-to-storm prelude before the unchanged v9 choreography (storm theme only).
  var PRELUDE_MS = 1400;
  // Storm v4 timing. A monotone cubic Hermite warp replaces the piecewise-linear clock,
  // so playback speed changes continuously and never jumps at a phase boundary.
  var STORM_SHOW_REAL_END = 4120;
  var stormKnotR = [0, 500, 1080, 1940, 4120];
  var stormKnotW = [0, 380, 1400, 3340, 6080];
  var stormSlope = (function () {
    var n = stormKnotR.length, d = [], m = [], i;
    for (i = 0; i < n - 1; i++) d.push((stormKnotW[i + 1] - stormKnotW[i]) / (stormKnotR[i + 1] - stormKnotR[i]));
    m.push(d[0]);
    for (i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
    m.push(d[n - 2]);
    for (i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      var a = m[i] / d[i], b = m[i + 1] / d[i], sq = a * a + b * b;
      if (sq > 9) {
        var tau = 3 / Math.sqrt(sq);
        m[i] = tau * a * d[i];
        m[i + 1] = tau * b * d[i];
      }
    }
    return m;
  })();
  function stormWall(real) {
    if (real <= 0) return 0;
    var n = stormKnotR.length;
    if (real >= stormKnotR[n - 1]) {
      return stormKnotW[n - 1] + stormSlope[n - 1] * (real - stormKnotR[n - 1]);
    }
    var i = 0;
    while (i < n - 2 && real > stormKnotR[i + 1]) i++;
    var h = stormKnotR[i + 1] - stormKnotR[i];
    var u = (real - stormKnotR[i]) / h;
    var u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * stormKnotW[i]
      + (u3 - 2 * u2 + u) * h * stormSlope[i]
      + (-2 * u3 + 3 * u2) * stormKnotW[i + 1]
      + (u3 - u2) * h * stormSlope[i + 1];
  }
  function stormReal(wall) {
    if (wall <= 0) return 0;
    var lo = 0, hi = 5200, mid = 0;
    for (var i = 0; i < 28; i++) {
      mid = (lo + hi) / 2;
      if (stormWall(mid) < wall) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function stormSpeedAt(real) {
    var a = Math.max(0, real - 1);
    return (stormWall(real + 1) - stormWall(a)) / (real + 1 - a);
  }
  var stormFlashHistory = [];
  function loadStorm() {
    if (!stormSky) {
      stormSky = new Image();
      stormSky.decoding = "async";
      stormSky.src = base + "albie-storm.webp";
      if (stormSky.decode) stormSky.decode().catch(function () {});
      stormClouds = new Image();
      stormClouds.decoding = "async";
      stormClouds.src = base + "albie-storm-clouds.webp";
      if (stormClouds.decode) stormClouds.decode().catch(function () {});
      sunnySky = new Image();
      sunnySky.decoding = "async";
      sunnySky.src = base + "albie-sunny.webp";
      if (sunnySky.decode) sunnySky.decode().catch(function () {});
    }
  }
  function ensurePlatinumSprites(S) {
    if (S.platinum) return S.platinum;
    var pal = { rain: [], soft: [], sprites: {} };
    for (var key in S) pal.sprites[key] = S[key];
    for (var k = 0; k < RAIN_N; k++) {
      var h = k * 360 / RAIN_N;
      var weight = [0,.35,.7,1,1,.85,.7,.65,.7,.85,.9,.85,.7,.5,.3,.1,0,0,0,0,0,0,0,0][k];
      var hue = Math.abs(h - 60) < 30 ? h - 12 * (1 - Math.abs(h - 60) / 30) : h;
      pal.rain.push("hsl(" + hue + ",100%," + (43 - weight * 12) + "%)");
      pal.soft.push("hsl(" + hue + ",100%," + (48 - weight * 12) + "%)");
      if (k === 0) pal.sprites.rain = [];
      pal.sprites.rain.push(radialSprite(128, [
        [0, "hsla(" + hue + ",100%," + (46-weight*10) + "%,.72)"],
        [.28, "hsla(" + hue + ",100%,46%,.30)"],
        [.6, "hsla(" + hue + ",100%,48%,.08)"],
        [1, "hsla(" + hue + ",100%,48%,0)"]
      ]));
    }
    pal.sprites.white = radialSprite(128, [[0,"rgba(95,50,220,.85)"],[.3,"rgba(110,50,230,.30)"],[1,"rgba(110,50,230,0)"]]);
    pal.sprites.violet = radialSprite(128, [[0,"rgba(110,50,235,.65)"],[.4,"rgba(110,50,235,.20)"],[1,"rgba(110,50,235,0)"]]);
    S.platinum = pal;
    return pal;
  }
  if (stormTheme) loadStorm();
  if (stormTheme) {
    // v4: the side-profile atlas (Albie with the rocket launcher) is no longer drawn.
    setTimeout(function () {
      if (reducedMotion()) return;
      ensurePlatinumSprites(ensureSprites());
    }, 120);
  }

  function allowStormFlash() {
    var now = Date.now();
    stormFlashHistory = stormFlashHistory.filter(function (at) { return now - at < 1000; });
    if (stormFlashHistory.length >= 2) return false;
    if (stormFlashHistory.length && now - stormFlashHistory[stormFlashHistory.length - 1] < 500) return false;
    stormFlashHistory.push(now);
    return true;
  }

  function runIntro() {
    fxShowDone = false;
    stopFxLinger();
    var g = shapeGeometry();
    resetDrawCache();
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var qTier = 0;
    var qSamples = [];
    var qLastNow = 0;
    var qSlowStreak = 0;
    var darkVeilCanvas = null, darkVeilCutCanvas = null;
    function applyQualityTier(nextTier) {
      if (nextTier <= qTier) return;
      qTier = nextTier;
      var targetDpr = qTier >= 2 ? 1 : Math.min(dpr, 1.5);
      if (targetDpr < dpr) {
        dpr = targetDpr;
        fxCanvas.width = Math.max(1, Math.round(g.vw * dpr));
        fxCanvas.height = Math.max(1, Math.round(g.vh * dpr));
      }
    }
    fxCanvas.width = Math.max(1, Math.round(g.vw * dpr));
    fxCanvas.height = Math.max(1, Math.round(g.vh * dpr));
    fxCanvas.classList.add("albie2-fx-on");
    var ctx = fxCanvas.getContext("2d");
    var SPR = ensureSprites();
    if (stormTheme) initStormLayers(g.vw, g.vh);

    var f = g.full;
    var panelW = f.r - f.l, panelH = f.b - f.t;
    var rad = Math.min(f.rad, panelW / 2, panelH / 2);
    var radPx = rad.toFixed(2) + "px";

    // Orbiting planets swing ~22px either side of the beam. Where the panel sits close to a
    // screen edge (phones), trace a slightly inset path during the beam phase so the orbits are
    // never clipped, then let the finished frame settle outward onto the real panel edge.
    var ORBIT_R = Math.max(17, Math.min(22, panelW * 0.058));
    var need = ORBIT_R + 9;
    var room = Math.min(f.l, g.vw - f.r, f.t);
    var beamInset = Math.max(0, Math.min(16, need - room));
    var fb = { l: f.l + beamInset, t: f.t + beamInset, r: f.r - beamInset, b: f.b - beamInset, rad: Math.max(6, rad - beamInset * 0.5) };
    var pathA0 = sampleHalfPerimeter(fb, true);
    var pathB0 = sampleHalfPerimeter(fb, false);
    var pathA1 = beamInset > 0 ? sampleHalfPerimeter(f, true) : pathA0;
    var pathB1 = beamInset > 0 ? sampleHalfPerimeter(f, false) : pathB0;
    // Working copies morphed every frame from the inset path to the real edge.
    function clonePath(p) {
      var pts = [];
      for (var i = 0; i < p.pts.length; i++) { var q = p.pts[i]; pts.push({ x: q.x, y: q.y, tx: q.tx, ty: q.ty, nx: q.nx, ny: q.ny, s: q.s }); }
      return { pts: pts, total: p.total, cornerP: p.cornerP, cornerPt: { x: p.cornerPt.x, y: p.cornerPt.y } };
    }
    var pathA = clonePath(pathA0), pathB = clonePath(pathB0);
    function morphPath(dst, a, b, k) {
      for (var i = 0; i < dst.pts.length; i++) {
        var p = dst.pts[i], q = a.pts[i], r = b.pts[i];
        p.x = lerp(q.x, r.x, k); p.y = lerp(q.y, r.y, k);
        p.nx = lerp(q.nx, r.nx, k); p.ny = lerp(q.ny, r.ny, k);
      }
      dst.total = lerp(a.total, b.total, k);
      dst.cornerPt.x = lerp(a.cornerPt.x, b.cornerPt.x, k);
      dst.cornerPt.y = lerp(a.cornerPt.y, b.cornerPt.y, k);
    }
    var startPt = pathA.pts[0];
    var meetPt = pathA.pts[pathA.pts.length - 1];
    var panelCx = (f.l + f.r) / 2, panelCy = (f.t + f.b) / 2;

    // Timeline (ms).
    // Storm theme starts the beams before the prelude ends, so the first beam emerges
    // during the last takeover strike, and still meets at the same show time.
    var BEAM_START = stormTheme ? -340 : 80, BEAM_MS = stormTheme ? 1320 : 900, MEET = BEAM_START + BEAM_MS; // 980
    var SCAN_START = 1060, SCAN_MS = 520, SCAN_END = SCAN_START + SCAN_MS; // 1580
    var MORPH_START = 1180, MORPH_MS = 420;
    var FRAME_FADE_START = 1640, FRAME_FADE_MS = 420;

    // Deterministic particles so the show is silky and repeatable.
    var seed = 1337;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var stars = [];
    for (var si = 0; si < 70; si++) {
      stars.push({ x: rnd() * g.vw, y: rnd() * g.vh, r: 0.5 + rnd() * 1.1, ph: rnd() * Math.PI * 2, sp: 0.004 + rnd() * 0.006, c: rnd() < 0.25 ? "#FFD6F6" : (rnd() < 0.5 ? "#BFF8FF" : "#FFFFFF") });
    }
    var trailSparks = [];
    for (var sp = 0; sp < 40; sp++) {
      var bt = BEAM_START + 60 + (sp / 40) * (BEAM_MS - 80);
      var side = sp % 2 === 0 ? pathA : pathB;
      var pAt = smoother(clamp01((bt - BEAM_START) / BEAM_MS));
      trailSparks.push({
        t0: bt, life: 260 + rnd() * 200, path: side, pAt: pAt,
        ang: (rnd() - 0.5) * 1.8, spd: 40 + rnd() * 90,
        hue: sp * 47,
        r: 3.2 + rnd() * 3.2
      });
    }
    // Collision sparks fan inward (down and right from the top-left meeting corner).
    var burstSparks = [];
    for (var bs = 0; bs < 34; bs++) {
      var bang = (bs / 34) * Math.PI * 0.5 + (rnd() - 0.5) * 0.22;
      var bspd = 120 + rnd() * 330;
      burstSparks.push({
        t0: MEET, life: 420 + rnd() * 320,
        vx: Math.cos(bang) * bspd, vy: Math.sin(bang) * bspd,
        hue: bs * (360 / 34),
        r: 4.5 + rnd() * 5.5
      });
    }
    // Circuit traces for the holographic formation.
    var circuits = [];
    for (var ci = 0; ci < 9; ci++) {
      var horiz = ci % 2 === 0;
      circuits.push({ horiz: horiz, a: rnd(), b: rnd(), len: 0.18 + rnd() * 0.3, hue: ci * 40 });
    }

    // Hide dark panel until the holographic scan sweep begins.
    setClip(panel, "inset(0px 0px " + panelH.toFixed(2) + "px 0px round " + radPx + ")");
    var scanDone = false;

    var HELIX_TURNS = Math.max(4.2, Math.min(6.5, pathA0.total / 150));

    // Rolling storm clouds and upward-branching multicolour lightning.
    // Separate randomness preserves every approved v9 particle and shot.
    var stormStrikes = [];
    if (stormTheme) {
      var stormSeed = 9173;
      var sr = function () { stormSeed = (stormSeed * 16807) % 2147483647; return (stormSeed - 1) / 2147483646; };
      // Real-time spacing stays at least 520ms so the unchanged limiter can show every strike.
      var strikeTimes = [540, 1060, 1580, 2100, 2620, 3140, 3660].map(stormWall);
      var strikeColours = ["255,55,180", "0,225,255", "165,85,255", "80,255,135", "255,170,30", "255,65,95", "70,150,255"];
      var jagged = function (a, b, depth, spread) {
        if (depth === 0) return [a, b];
        var mid = {
          x: (a.x + b.x) / 2 + (sr() - 0.5) * spread,
          y: (a.y + b.y) / 2 + (sr() - 0.5) * spread * 0.22
        };
        return jagged(a, mid, depth - 1, spread * 0.55).slice(0, -1).concat(jagged(mid, b, depth - 1, spread * 0.55));
      };
      for (var stIdx = 0; stIdx < strikeTimes.length; stIdx++) {
        var stTime = strikeTimes[stIdx];
        var leftSide = stIdx % 2 === 0;
        var main;
        var wideScreen = f.l > g.vw * 0.28;
        var start, finish;
        if (stTime < PRELUDE_MS + 500 && !wideScreen) {
          // Full-height strikes before and during the panel reveal.
          start = { x: g.vw * (leftSide ? 0.30 : 0.72), y: g.vh * 0.91 };
          finish = { x: g.vw * (leftSide ? 0.65 : 0.32), y: g.vh * 0.015 };
        } else if (wideScreen) {
          start = { x: f.l * (leftSide ? 0.30 : 0.76), y: g.vh * 0.96 };
          finish = { x: f.l * (leftSide ? 0.72 : 0.25), y: g.vh * 0.025 };
        } else {
          // On phones, later bolts climb the outer side of the platinum panel
          // and burst across the open sky above it.
          start = { x: leftSide ? 5 : g.vw - 5, y: g.vh - 8 };
          finish = { x: g.vw * (leftSide ? 0.67 : 0.32), y: 8 };
        }
        if (stTime >= PRELUDE_MS + 500 && !wideScreen) {
          var edgeX = leftSide ? 6 : g.vw - 6;
          var turn = { x: edgeX, y: Math.max(30, f.t - 4) };
          var upperMid = { x: g.vw * (leftSide ? 0.32 : 0.68), y: Math.max(18, f.t * 0.48) };
          main = jagged(start, turn, 5, 16).slice(0, -1)
            .concat(jagged(turn, upperMid, 4, 70).slice(0, -1))
            .concat(jagged(upperMid, finish, 4, 80));
          for (var ci3 = 0; ci3 < main.length; ci3++) {
            main[ci3].x = Math.max(3, Math.min(g.vw - 3, main[ci3].x));
          }
        } else {
          main = jagged(start, finish, 6, g.vw * (wideScreen ? 0.18 : 0.43));
        }
        var branches = [];
        for (var br = 0; br < 7; br++) {
          var bi3 = Math.floor(main.length * (0.16 + br * 0.115));
          var origin = main[bi3];
          var direction = br % 2 === 0 ? -1 : 1;
          var length = (stIdx >= 2 && !wideScreen && origin.y > f.t) ? 14 : (45 + sr() * 85);
          var endPoint = {
            x: Math.max(3, Math.min(g.vw - 3, origin.x + direction * length)),
            y: Math.max(2, origin.y - length * (0.65 + sr() * 0.65))
          };
          var branch = jagged(origin, endPoint, 3, length * 0.55);
          branches.push({ pts: branch, at: bi3 / (main.length - 1) });
          if (br % 2 === 0) {
            var fork = branch[4];
            branches.push({
              pts: jagged(fork, { x: Math.max(2, Math.min(g.vw - 2, fork.x - direction * length * 0.25)), y: Math.max(2, fork.y - length * 0.48) }, 2, 20),
              at: bi3 / (main.length - 1) + 0.025
            });
          }
        }
        stormStrikes.push({
          t0: stTime, main: main, branches: branches, colour: strikeColours[stIdx],
          allowed: null,
          glowX: (stTime >= PRELUDE_MS + 500 && !wideScreen) ? g.vw * (leftSide ? 0.38 : 0.62) : (start.x + finish.x) / 2,
          glowY: (stTime >= PRELUDE_MS + 500 && !wideScreen) ? Math.max(45, f.t * 0.55) : g.vh * (0.22 + 0.12 * (stIdx % 2))
        });
      }
    }

    function stormImage(img, t, layer) {
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var W = g.vw, H = g.vh;
      if (W / H > 1.05) {
        // Use broad overlapping mirrored sections on landscape screens.
        var height = H * 1.12;
        var width = Math.max(height * iw / ih, W / 2.2);
        var offset = layer ? -Math.sin(t * 0.00065) * 36 : Math.sin(t * 0.00048) * 32;
        var n = Math.ceil(W / width) + 2;
        for (var k = -1; k < n; k++) {
          var xx = k * width + offset;
          ctx.save();
          if ((k + 4) % 2) {
            ctx.translate(xx + width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(img, 0, -H * 0.04 + (layer ? -12 * Math.sin(t * 0.0008) : 0), width + 1, height);
          } else {
            ctx.drawImage(img, xx, -H * 0.04 + (layer ? -12 * Math.sin(t * 0.0008) : 0), width + 1, height);
          }
          ctx.restore();
        }
        return;
      }
      var scale = Math.max(W / iw, H / ih) * (layer ? 1.40 : 1.16);
      var sw = iw * scale, sh = ih * scale;
      var mx = layer ? -Math.sin(t * 0.00075 + 0.6) : Math.sin(t * 0.0005);
      var my = layer ? -0.35 - 0.35 * Math.cos(t * 0.0007) : 0.15 * Math.sin(t * 0.0006);
      ctx.drawImage(img, (W - sw) / 2 + mx * (sw - W) * 0.46, (H - sh) / 2 + my * (sh - H) * 0.46, sw, sh);
    }

    function lightningPath(points, progress) {
      var count = Math.floor((points.length - 1) * clamp01(progress));
      ctx.beginPath();
      if (count < 1) return false;
      ctx.moveTo(points[0].x, points[0].y);
      for (var j = 1; j <= count; j++) ctx.lineTo(points[j].x, points[j].y);
      return true;
    }

    function coverImage(img, dx, dy, zoom) {
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var scale = Math.max(g.vw / iw, g.vh / ih) * (zoom || 1);
      var sw = iw * scale, sh = ih * scale;
      ctx.drawImage(img, (g.vw - sw) / 2 + (dx || 0), (g.vh - sh) / 2 + (dy || 0), sw, sh);
    }

    // Draw the storm image shifted sideways (used while clouds rush in).
    function stormShifted(img, dx, dy, zoom) {
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var W = g.vw, H = g.vh;
      var scale = Math.max(W / iw, H / ih) * 1.16 * (zoom || 1);
      var sw = iw * scale, sh = ih * scale;
      ctx.drawImage(img, (W - sw) / 2 + dx, (H - sh) / 2 + dy, sw, sh);
    }

    // Prelude (wall clock 0..PRELUDE_MS): bright sunny sky, then storm clouds crossfade in
    // on compositor-only CSS layers while the sun dims and two escalating strikes fire.
    function drawSunGlow(w, fade, dim) {
      if (dim <= 0.001 || fade <= 0.001) return;
      var W = g.vw, H = g.vh;
      var sunX = W * 0.72, sunY = H * 0.13;
      var sunR = Math.max(W, H) * 0.42;
      var pulse = 0.92 + 0.08 * Math.sin(w * 0.004);
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      stamp(ctx, SPR.sun, sunX, sunY, sunR, fade * pulse * dim);
      ctx.restore();
    }

    function drawPrelude(w, fade) {
      var rush = smoother(clamp01((w - 380) / (PRELUDE_MS - 380)));
      var blend = rush > 0.001 ? smoother(clamp01(rush / 0.94)) : 0;
      var kc = rush > 0.12 ? smoother(clamp01((rush - 0.12) / 0.88)) : 0;
      // Storm clouds are fully opaque and roll in from the top downward behind a soft
      // mask, so the darkening is gradual and staggered instead of one whole-screen fade.
      var rolled = rush > 0.001;
      syncStormMatch(0, Math.sin(w * 0.0006) * 6, rolled ? fade : 0, rolled ? fade * 0.58 * Math.min(1, kc / Math.max(blend, 0.001)) : 0, blend >= 0.998 ? 0 : fade, rolled ? rush : 1);

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      drawSunGlow(w, fade, 1 - smoother(clamp01((rush - 0.05) / 0.8)));
      if (rush > 0.001) drawStormBolts(w, fade, rush, 0);
      // First beam emerges while the last takeover strike is still in the sky.
      var pt = w - PRELUDE_MS;
      if (pt > BEAM_START) {
        var beamT0 = clamp01((pt - BEAM_START) / BEAM_MS);
        var bp0 = smoother(beamT0);
        if (beamT0 > 0) {
          drawBeamWithPlanets(pathA, bp0, beamT0, 1, pt, 0, 0);
          drawBeamWithPlanets(pathB, bp0, beamT0, 1, pt, Math.PI * 0.5, 0);
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function drawStorm(t, va, revealTop) {
      if (reducedMotion()) t = 0;
      syncStormMatch(t, 0, 1, 0.58, 0);
      drawStormBolts(stormTheme ? t + PRELUDE_MS : t, va, 1, revealTop);
      if (stormTheme) {
        var sunDim = 1 - smoother(clamp01((t + 80) / 480));
        if (sunDim > 0.001) drawSunGlow(t + PRELUDE_MS, va, sunDim * 0.28);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    // strength scales bolt size and glow so the build-up escalates.
    function drawStormBolts(t, va, strength, revealTop) {
      var clipped = false;
      for (var q = 0; q < stormStrikes.length; q++) {
        var bolt = stormStrikes[q];
        var age = t - bolt.t0;
        if (age < 0) continue;
        if (bolt.allowed === null) {
          bolt.allowed = age < 180 && !reducedMotion() && allowStormFlash();
        }
        if (!bolt.allowed || age > 600 || reducedMotion()) continue;
        if (!clipped && revealTop > f.t + 1) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, g.vw, g.vh);
          ctx.rect(f.l, f.t, panelW, Math.max(0, revealTop - f.t));
          ctx.clip("evenodd");
          clipped = true;
        }
        // One smooth pulse per strike, without repeated flicker.
        var intensity = smoother(clamp01(age / 65)) * (1 - smoother(clamp01((age - 300) / 300)));
        var grow = easeOut(clamp01(age / 150));
        var colour = bolt.colour;
        var bScale = (0.55 + 0.45 * strength) * (bolt.t0 < PRELUDE_MS ? 0.7 + 0.3 * q : 1);
        ctx.globalCompositeOperation = "screen";
        // Keep the bolt glow under about a quarter of the viewport: the stamp is a square of side 2r.
        var glowRadius = Math.min(g.vw * 0.66, 300, Math.sqrt(0.24 * g.vw * g.vh) / 2);
        var glowSpr = SPR.boltGlows[colour];
        if (!glowSpr) {
          glowSpr = radialSprite(128, [[0, "rgba(" + colour + ",0.48)"], [0.35, "rgba(" + colour + ",0.25)"], [1, "rgba(" + colour + ",0)"]]);
          SPR.boltGlows[colour] = glowSpr;
        }
        stamp(ctx, glowSpr, bolt.glowX, bolt.glowY, glowRadius, va * intensity * (0.6 + 0.4 * strength));

        if (!bolt.grad) {
          var grad = ctx.createLinearGradient(0, g.vh, 0, 0);
          var hues = [330, 285, 215, 180, 125, 48, 330];
          for (var hi3 = 0; hi3 < hues.length; hi3++) {
            grad.addColorStop(hi3 / (hues.length - 1), "hsl(" + ((hues[hi3] + q * 38) % 360) + ",100%,66%)");
          }
          bolt.grad = grad;
        }
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        var passes = qTier >= 2 ? [
          { width: 12 * bScale, alpha: 0.36, colour: bolt.grad },
          { width: 2.2 * Math.max(0.8, bScale), alpha: 0.96, colour: "#F4FCFF" }
        ] : (qTier === 1 ? [
          { width: 16 * bScale, alpha: 0.24, colour: bolt.grad },
          { width: 5.4 * bScale, alpha: 0.95, colour: bolt.grad },
          { width: 1.8 * Math.max(0.8, bScale), alpha: 0.96, colour: "#F4FCFF" }
        ] : [
          { width: 24 * bScale, alpha: 0.14, colour: bolt.grad },
          { width: 12 * bScale, alpha: 0.30, colour: bolt.grad },
          { width: 5.4 * bScale, alpha: 0.95, colour: bolt.grad },
          { width: 1.8 * Math.max(0.8, bScale), alpha: 0.96, colour: "#F4FCFF" }
        ]);
        for (var pass = 0; pass < passes.length; pass++) {
          var ps = passes[pass];
          ctx.strokeStyle = ps.colour;
          ctx.globalAlpha = va * intensity * ps.alpha;
          ctx.lineWidth = ps.width;
          if (lightningPath(bolt.main, grow)) ctx.stroke();
          ctx.lineWidth = ps.width * 0.43;
          ctx.globalAlpha = va * intensity * ps.alpha * 0.8;
          for (var bb = 0; bb < bolt.branches.length; bb++) {
            var branch2 = bolt.branches[bb];
            var bp3 = clamp01((grow - branch2.at) / 0.18);
            if (lightningPath(branch2.pts, bp3)) ctx.stroke();
          }
        }
      }
      if (clipped) ctx.restore();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    // Saturated pigment colours keep the same effects vivid over platinum.
    var platinumActive = false;
    var platinumBlend = function () { return platinumActive ? "source-over" : "lighter"; };
    function withPlatinum(fn) {
      var palette = ensurePlatinumSprites(SPR);
      var savedRain = RAIN.slice(), savedSoft = RAIN_SOFT.slice(), savedSprites = SPR;
      platinumActive = true;
      for (var j = 0; j < RAIN_N; j++) { RAIN[j] = palette.rain[j]; RAIN_SOFT[j] = palette.soft[j]; }
      SPR = palette.sprites;
      try { fn(); }
      finally {
        for (var m = 0; m < RAIN_N; m++) { RAIN[m] = savedRain[m]; RAIN_SOFT[m] = savedSoft[m]; }
        SPR = savedSprites;
        platinumActive = false;
      }
    }
    if (stormTheme) ensurePlatinumSprites(SPR);
    function drawFireworksForTheme(t, fade) {
      if (!bursts.length && !embers.length && !ripples.length) return;
      drawEmbersAndRipples(t, fade);
    }

    var darkIconR = Math.max(g.icon.r - g.icon.l, g.icon.b - g.icon.t) / 2 + 4;
    if (!stormTheme) {
      var iconInnerSq = (darkIconR * 0.7) * (darkIconR * 0.7);
      var iconOuterSq = (darkIconR * 1.35 + 2) * (darkIconR * 1.35 + 2);
      for (var sfi = 0; sfi < stars.length; sfi++) {
        var st = stars[sfi];
        var sdx = st.x - g.iconCx, sdy = st.y - g.iconCy;
        var sd2 = sdx * sdx + sdy * sdy;
        st.inIcon = sd2 < iconInnerSq;
        st.nearIcon = !st.inIcon && sd2 < iconOuterSq;
        st.inPanel = (st.x >= f.l + rad && st.x <= f.r - rad && st.y >= f.t && st.y <= f.b) ||
          (st.x >= f.l && st.x <= f.r && st.y >= f.t + rad && st.y <= f.b - rad);
      }
    }
    var darkVeilDpr = 1;
    function buildDarkVeil(cutPanel) {
      var vd = darkVeilDpr;
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(g.vw * vd));
      c.height = Math.max(1, Math.round(g.vh * vd));
      var vc = c.getContext("2d");
      vc.setTransform(vd, 0, 0, vd, 0, 0);
      if (cutPanel && darkVeilCanvas) {
        vc.globalCompositeOperation = "source-over";
        vc.globalAlpha = 1;
        vc.drawImage(darkVeilCanvas, 0, 0, g.vw, g.vh);
        vc.globalCompositeOperation = "destination-out";
        vc.save();
        roundedRectPath(vc, f.l, f.t, panelW, panelH, rad);
        vc.clip();
        vc.fillStyle = "rgba(0,0,0,1)";
        vc.fillRect(f.l - 2, f.t - 2, panelW + 4, panelH + 4);
        vc.restore();
        return c;
      }
      vc.globalCompositeOperation = "source-over";
      vc.globalAlpha = 0.9;
      vc.fillStyle = "#03061a";
      vc.fillRect(0, 0, g.vw, g.vh);
      vc.globalCompositeOperation = "lighter";
      var maxDim = Math.max(panelW, panelH);
      stamp(vc, SPR.violet, panelCx - panelW * 0.2, panelCy - panelH * 0.25, maxDim * 0.75, 0.22);
      stamp(vc, SPR.magenta, f.r, f.b, maxDim * 0.55, 0.12);
      stamp(vc, SPR.cyan, f.l, f.t, maxDim * 0.5, 0.12);
      vc.globalCompositeOperation = "destination-out";
      vc.globalAlpha = 1;
      var ig = vc.createRadialGradient(g.iconCx, g.iconCy, darkIconR * 0.7, g.iconCx, g.iconCy, darkIconR * 1.35);
      ig.addColorStop(0, "rgba(0,0,0,1)");
      ig.addColorStop(1, "rgba(0,0,0,0)");
      vc.fillStyle = ig;
      vc.beginPath(); vc.arc(g.iconCx, g.iconCy, darkIconR * 1.35, 0, Math.PI * 2); vc.fill();
      if (cutPanel) {
        vc.save();
        roundedRectPath(vc, f.l, f.t, panelW, panelH, rad);
        vc.clip();
        vc.fillStyle = "rgba(0,0,0,1)";
        vc.fillRect(f.l - 2, f.t - 2, panelW + 4, panelH + 4);
        vc.restore();
      }
      return c;
    }

    // Veil: deep space behind the show, with the panel interior and Albie kept clear.
    function drawVeil(t, revealTop) {
      // After the prelude the storm is already on screen, so it does not fade in again.
      var vIn = stormTheme ? 1 : smoother(clamp01(t / 150));
      // v5: the dark night sky stays through the opening, then dissolves once it settles.
      var vOut = stormTheme ? 1 - smoother(clamp01((t - 4180) / 510)) : 1;
      var va = vIn * vOut;
      if (va <= 0.004) return 0;
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      if (stormTheme) {
        drawStorm(t, va, revealTop);
        ctx.restore();
        return va;
      }
      var fullyRevealed = revealTop >= f.b + 26;
      var straightScan = !fullyRevealed && revealTop > f.t + rad + 26 && revealTop < f.b - rad;
      if (fullyRevealed) {
        if (!darkVeilCutCanvas) darkVeilCutCanvas = buildDarkVeil(true);
        ctx.globalAlpha = va;
        ctx.drawImage(darkVeilCutCanvas, 0, 0, g.vw, g.vh);
      } else if (straightScan) {
        if (!darkVeilCanvas) darkVeilCanvas = buildDarkVeil(false);
        if (!darkVeilCutCanvas) darkVeilCutCanvas = buildDarkVeil(true);
        var splitY = Math.floor((revealTop - 26) * darkVeilDpr);
        var splitCss = splitY / darkVeilDpr;
        ctx.globalAlpha = va;
        if (splitY > 0) ctx.drawImage(darkVeilCutCanvas, 0, 0, darkVeilCutCanvas.width, splitY, 0, 0, g.vw, splitCss);
        if (splitY < darkVeilCanvas.height) ctx.drawImage(darkVeilCanvas, 0, splitY, darkVeilCanvas.width, darkVeilCanvas.height - splitY, 0, splitCss, g.vw, g.vh - splitCss);
      } else {
        if (!darkVeilCanvas) darkVeilCanvas = buildDarkVeil(false);
        ctx.globalAlpha = va;
        ctx.drawImage(darkVeilCanvas, 0, 0, g.vw, g.vh);
      }
      ctx.globalCompositeOperation = "lighter";
      var starStep = qTier >= 2 ? 2 : 1;
      for (var i = 0; i < stars.length; i += starStep) {
        var s = stars[i];
        if (s.inIcon) continue;
        if (fullyRevealed && s.inPanel) continue;
        if (!fullyRevealed && revealTop > f.t + 28 && s.inPanel && s.y < revealTop - 26) continue;
        var tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(s.ph + t * s.sp));
        var stAlpha = va * tw * 0.85;
        if (s.nearIcon) {
          var sdist = Math.hypot(s.x - g.iconCx, s.y - g.iconCy);
          var fadeK = clamp01((sdist - darkIconR * 0.7) / (darkIconR * 0.65));
          stAlpha *= fadeK;
          if (stAlpha <= 0.004) continue;
        }
        ctx.globalAlpha = stAlpha;
        ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      // Keep the revealed chat crisp during the scan sweep.
      if (straightScan) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        var rg0 = ctx.createLinearGradient(0, revealTop - 26, 0, revealTop);
        rg0.addColorStop(0, "rgba(0,0,0,1)");
        rg0.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg0;
        ctx.fillRect(f.l, revealTop - 26, panelW, 26);
      } else if (!fullyRevealed && revealTop > f.t + 1) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.save();
        roundedRectPath(ctx, f.l, f.t, panelW, panelH, rad);
        ctx.clip();
        var rg = ctx.createLinearGradient(0, revealTop - 26, 0, revealTop);
        rg.addColorStop(0, "rgba(0,0,0,1)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(f.l - 2, f.t - 2, panelW + 4, Math.max(0, revealTop - 26 - f.t + 2));
        ctx.fillStyle = rg;
        ctx.fillRect(f.l - 2, revealTop - 26, panelW + 4, 26);
        ctx.restore();
      }
      ctx.restore();
      return va;
    }

    // Orbiting planet helices. Drawn as additive glow stamps plus a bright filament.
    // Projected 3D orbit: sideways swing along the normal, plus a smaller swing along the
    // direction of travel from the depth, so each orbit reads as a loop around the beam.
    var DEPTH_K = 0.5;
    function helixPoint(p, phi, amp, out) {
      var side = Math.sin(phi) * amp, along = Math.cos(phi) * amp * DEPTH_K;
      out.x = p.x + p.nx * side + p.tx * along;
      out.y = p.y + p.ny * side + p.ty * along;
    }
    var hp1 = { x: 0, y: 0 }, hp2 = { x: 0, y: 0 };
    function drawHelixPass(path, maxIdx, tip, front, orbitFade, trailAlpha, omega, spin, beamDone, phaseHue, t) {
      if (orbitFade <= 0.005) return;
      var pts = path.pts;
      var tailSpan = path.total * 0.62;
      var headDist = tip.s;
      var planets = [
        { off: 0, hueOff: 0 },
        { off: Math.PI, hueOff: 180 }
      ];
      // Bucket helix segments by rainbow hue so each colour is one stroke.
      if (!path.buckets) { path.buckets = []; for (var bi = 0; bi < RAIN_N; bi++) path.buckets.push([]); }
      ctx.lineCap = "round";
      for (var pl = 0; pl < 2; pl++) {
        var pOff = planets[pl].off;
        var hueShift = t * 0.16 + planets[pl].hueOff + phaseHue;
        // Glow halo stamps along the helix.
        var hkStep = (!stormTheme && qTier >= 2) ? 4 : 2;
        for (var k = 0; k <= maxIdx; k += hkStep) {
          var q = pts[k];
          var ageK = (headDist - q.s) / tailSpan;
          if (ageK > 1 && !beamDone) continue;
          var fadeK = beamDone ? 1 : Math.pow(1 - Math.max(0, ageK), 1.1);
          var phiK = q.s * omega - spin + pOff;
          var zK = Math.cos(phiK);
          if ((front && zK < 0) || (!front && zK >= 0)) continue;
          var ampK = ORBIT_R * Math.min(1, q.s / 40, (path.total - q.s) / 36);
          helixPoint(q, phiK, ampK, hp1);
          var dK = 0.5 + 0.5 * zK;
          stamp(ctx, SPR.rain[rainIdx(q.s * 0.55 - hueShift)], hp1.x, hp1.y, lerp(8, 15, dK), fadeK * orbitFade * trailAlpha * lerp(0.35, 0.8, dK));
        }
        // Bright rainbow filament, bucketed by hue.
        var bk = path.buckets;
        for (var bz = 0; bz < RAIN_N; bz++) bk[bz].length = 0;
        for (var i = 1; i <= maxIdx; i++) {
          var a = pts[i - 1], b = pts[i];
          var age = (headDist - b.s) / tailSpan;
          if (!beamDone && age > 1) continue;
          var phiA = a.s * omega - spin + pOff;
          var phiB = b.s * omega - spin + pOff;
          var z = Math.cos((phiA + phiB) * 0.5);
          if ((front && z < 0) || (!front && z >= 0)) continue;
          var ampA = ORBIT_R * Math.min(1, a.s / 40, (path.total - a.s) / 36);
          var ampB = ORBIT_R * Math.min(1, b.s / 40, (path.total - b.s) / 36);
          helixPoint(a, phiA, ampA, hp1);
          helixPoint(b, phiB, ampB, hp2);
          bk[rainIdx(b.s * 0.55 - hueShift)].push(hp1.x, hp1.y, hp2.x, hp2.y);
        }
        var depthAvg = front ? 1 : 0.5;
        ctx.lineWidth = front ? 3.0 : 2.0;
        for (var bs2 = 0; bs2 < RAIN_N; bs2++) {
          var sg = bk[bs2];
          if (!sg.length) continue;
          ctx.strokeStyle = RAIN[bs2];
          ctx.globalAlpha = orbitFade * trailAlpha * depthAvg;
          ctx.beginPath();
          if (stormTheme) {
            for (var q2 = 0; q2 < sg.length; q2 += 4) { ctx.moveTo(sg[q2], sg[q2 + 1]); ctx.lineTo(sg[q2 + 2], sg[q2 + 3]); }
          } else {
            var hlx = -1e9, hly = -1e9;
            for (var q2 = 0; q2 < sg.length; q2 += 4) {
              var hx0 = sg[q2], hy0 = sg[q2 + 1], hx1 = sg[q2 + 2], hy1 = sg[q2 + 3];
              if (hx0 !== hlx || hy0 !== hly) ctx.moveTo(hx0, hy0);
              ctx.lineTo(hx1, hy1);
              hlx = hx1; hly = hy1;
            }
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    function drawBeamWithPlanets(path, bp, beamT, trailAlpha, t, phaseOffset, frameGlow) {
      if (bp <= 0.002 || trailAlpha <= 0.005) return;
      var pts = path.pts;
      var maxIdx = Math.min(pts.length - 1, Math.floor(bp * (pts.length - 1)));
      var tip = evalSampled(path, bp);
      var omega = (HELIX_TURNS * Math.PI * 2) / (pathA0.total || 1);
      var spin = t * 0.0072 + phaseOffset;
      var beamDone = beamT >= 1;
      var orbitFade = beamDone ? (1 - smoother(clamp01((t - MEET - 40) / 300))) : 1;
      var headDist = tip.s;
      var cometSpan = path.total * 0.42;

      // Back halves of the orbiting helices.
      drawHelixPass(path, maxIdx, tip, false, orbitFade, trailAlpha, omega, spin, beamDone, phaseOffset * 60, t);

      // Main beam: thin luminous frame trail left behind, with a blazing comet tail near the head.
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Rainbow flowing along the beam: hue moves with distance and time.
      var flow = t * 0.22 + phaseOffset * 60;
      if (!path.buckets) { path.buckets = []; for (var bi0 = 0; bi0 < RAIN_N; bi0++) path.buckets.push([]); }
      var buckets = path.buckets;
      for (var bz0 = 0; bz0 < RAIN_N; bz0++) buckets[bz0].length = 0;
      // Wide saturated bloom stamps along the traced path.
      var kStep = !stormTheme ? 3 : (qTier >= 1 ? 7 : 5);
      for (var k = 0; k <= maxIdx; k += kStep) {
        var q = pts[k];
        var ageK = beamDone ? 1 : (headDist - q.s) / cometSpan;
        var comet = beamDone ? 0 : Math.pow(clamp01(1 - ageK), 1.4);
        stamp(ctx, SPR.rain[rainIdx(q.s * 0.5 - flow)], q.x, q.y, 18 + 16 * comet, trailAlpha * (0.5 + 0.4 * comet) * (0.7 + 0.3 * frameGlow));
      }
      for (var i = 1; i <= maxIdx + 1; i++) {
        var pa = pts[i - 1];
        var pb = i <= maxIdx ? pts[i] : tip;
        buckets[rainIdx(pb.s * 0.5 - flow)].push(pa.x, pa.y, pb.x, pb.y);
      }
      var beamPaths = null;
      if (!stormTheme && typeof Path2D !== "undefined") {
        beamPaths = [];
        for (var bbp = 0; bbp < RAIN_N; bbp++) {
          var sgp = buckets[bbp];
          if (!sgp.length) { beamPaths.push(null); continue; }
          var bp2 = new Path2D();
          var qn = sgp.length, qi2 = 0;
          while (qi2 < qn) {
            var sx0 = sgp[qi2], sy0 = sgp[qi2 + 1], sx1 = sgp[qi2 + 2], sy1 = sgp[qi2 + 3];
            qi2 += 4;
            bp2.moveTo(sx0, sy0);
            while (qi2 < qn && sgp[qi2] === sx1 && sgp[qi2 + 1] === sy1) {
              var nx1 = sgp[qi2 + 2], ny1 = sgp[qi2 + 3];
              if ((sx0 === sx1 && sx1 === nx1) || (sy0 === sy1 && sy1 === ny1)) {
                sx1 = nx1; sy1 = ny1;
              } else {
                bp2.lineTo(sx1, sy1);
                sx0 = sx1; sy0 = sy1; sx1 = nx1; sy1 = ny1;
              }
              qi2 += 4;
            }
            bp2.lineTo(sx1, sy1);
          }
          beamPaths.push(bp2);
        }
      }
      function strokeBuckets(lw, alpha, soft) {
        if (alpha <= 0.004) return;
        ctx.lineWidth = lw;
        ctx.globalAlpha = alpha > 1 ? 1 : alpha;
        for (var bb = 0; bb < RAIN_N; bb++) {
          if (beamPaths) {
            var pObj = beamPaths[bb];
            if (!pObj) continue;
            ctx.strokeStyle = soft ? RAIN_SOFT[bb] : RAIN[bb];
            ctx.stroke(pObj);
          } else {
            var sg2 = buckets[bb];
            if (!sg2.length) continue;
            ctx.strokeStyle = soft ? RAIN_SOFT[bb] : RAIN[bb];
            ctx.beginPath();
            for (var q3 = 0; q3 < sg2.length; q3 += 4) { ctx.moveTo(sg2[q3], sg2[q3 + 1]); ctx.lineTo(sg2[q3 + 2], sg2[q3 + 3]); }
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }
      // Wide colour halo, saturated body, brighter colour centre.
      if (qTier < 2) strokeBuckets(11, 0.32 * trailAlpha, false);
      strokeBuckets(5.2, 0.95 * trailAlpha, false);
      strokeBuckets(2.4, 0.95 * trailAlpha, true);
      if (!stormTheme) strokeBuckets(0.8, 0.5 * trailAlpha, true);

      // Comet tail: tapering bright rainbow segments behind the head.
      if (!beamDone) {
        var tailStart = Math.max(0, Math.floor((bp - cometSpan / path.total) * (pts.length - 1)));
        var cStep = stormTheme ? 2 : 1;
        if (stormTheme) {
          for (var c = tailStart + cStep; c <= maxIdx + cStep; c += cStep) {
            var a = pts[Math.max(0, c - cStep)];
            var b = c <= maxIdx ? pts[c] : tip;
            var u = clamp01(1 - (headDist - b.s) / cometSpan);
            if (u <= 0.01) continue;
            var hi = rainIdx(b.s * 0.5 - flow);
            ctx.strokeStyle = RAIN[hi];
            ctx.globalAlpha = (0.35 + 0.6 * u) * trailAlpha;
            ctx.lineWidth = 5 + 6 * u;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            ctx.strokeStyle = RAIN_SOFT[hi];
            ctx.globalAlpha = (0.3 + 0.7 * u) * trailAlpha;
            ctx.lineWidth = 1.6 + 2.2 * u;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        } else {
          for (var cPass = 0; cPass < 2; cPass++) {
            if (cPass === 0 && qTier >= 2) continue;
            var runHi = -1, runUq = -1, runOpen = false;
            for (var c = tailStart + cStep; c <= maxIdx + cStep; c += cStep) {
              var a = pts[Math.max(0, c - cStep)];
              var b = c <= maxIdx ? pts[c] : tip;
              var u = clamp01(1 - (headDist - b.s) / cometSpan);
              if (u <= 0.01) continue;
              var hi = rainIdx(b.s * 0.5 - flow);
              var uq = Math.round(u * 20);
              if (hi !== runHi || uq !== runUq) {
                if (runOpen) ctx.stroke();
                var uMid = uq / 20;
                ctx.strokeStyle = cPass === 0 ? RAIN[hi] : RAIN_SOFT[hi];
                ctx.globalAlpha = (cPass === 0 ? (0.35 + 0.6 * uMid) : (0.3 + 0.7 * uMid)) * trailAlpha;
                ctx.lineWidth = cPass === 0 ? (5 + 6 * uMid) : (1.6 + 2.2 * uMid);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                runHi = hi; runUq = uq; runOpen = true;
              } else {
                ctx.lineTo(b.x, b.y);
              }
            }
            if (runOpen) ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // Front halves of the orbiting helices.
      drawHelixPass(path, maxIdx, tip, true, orbitFade, trailAlpha, omega, spin, beamDone, phaseOffset * 60, t);

      // Blazing comet head with its two orbiting planets (depth sorted).
      var headOp = beamT > 0 && beamT < 1 ? Math.min(1, beamT * 9) * Math.min(1, (1 - beamT) * 14) : 0;
      if (headOp > 0.01) {
        var tipTaper = Math.min(1, tip.s / 40, (path.total - tip.s) / 36);
        var tipAmp = ORBIT_R * tipTaper;
        var orbs = [
          { phi: tip.s * omega - spin, hueOff: 0 },
          { phi: tip.s * omega - spin + Math.PI, hueOff: 180 }
        ];
        var drawOrb = function (o) {
          var z = Math.cos(o.phi);
          helixPoint(tip, o.phi, tipAmp, hp1);
          var ox = hp1.x, oy = hp1.y;
          var d = 0.5 + 0.5 * z;
          var oHue = rainIdx(tip.s * 0.5 - t * 0.22 + o.hueOff + phaseOffset * 60 + o.phi * 20);
          stamp(ctx, SPR.rain[oHue], ox, oy, lerp(18, 29, d), headOp * lerp(0.75, 1, d));
          ctx.globalAlpha = headOp;
          ctx.fillStyle = RAIN[oHue];
          ctx.beginPath(); ctx.arc(ox, oy, lerp(4.6, 7, d), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = RAIN_SOFT[oHue];
          ctx.beginPath(); ctx.arc(ox, oy, lerp(3.6, 5.4, d), 0, Math.PI * 2); ctx.fill();
          // Short comet streak behind each planet along its orbit.
          helixPoint(tip, o.phi + 0.55, tipAmp, hp2);
          ctx.strokeStyle = RAIN_SOFT[oHue];
          ctx.globalAlpha = headOp * 0.7 * lerp(0.6, 1, d);
          ctx.lineWidth = lerp(1.6, 2.8, d);
          ctx.beginPath(); ctx.moveTo(hp2.x, hp2.y); ctx.lineTo(ox, oy); ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.globalAlpha = 1;
        };
        if (tipAmp > 2) {
          ctx.save();
          ctx.globalAlpha = headOp * 0.55;
          ctx.strokeStyle = RAIN_SOFT[rainIdx(t * 0.2)];
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          for (var rr = 0; rr <= 28; rr++) {
            helixPoint(tip, (rr / 28) * Math.PI * 2, tipAmp, hp2);
            if (rr === 0) ctx.moveTo(hp2.x, hp2.y); else ctx.lineTo(hp2.x, hp2.y);
          }
          ctx.stroke();
          ctx.restore();
        }
        for (var o = 0; o < 2; o++) if (Math.cos(orbs[o].phi) < 0) drawOrb(orbs[o]);
        // Sun head: wide bloom, hot core, small star flare aligned with travel.
        var hHue = rainIdx(tip.s * 0.5 - flow);
        stamp(ctx, SPR.rain[(hHue + 4) % RAIN_N], tip.x, tip.y, 34, headOp * 0.8);
        stamp(ctx, SPR.rain[hHue], tip.x, tip.y, 22, headOp);
        stamp(ctx, SPR.white, tip.x, tip.y, 8, headOp * 0.7);
        ctx.save();
        ctx.translate(tip.x, tip.y);
        ctx.rotate(Math.atan2(tip.ty, tip.tx));
        ctx.globalAlpha = headOp * 0.55;
        ctx.drawImage(SPR.star, -24, -24, 48, 48);
        ctx.restore();
        ctx.globalAlpha = 1;
        for (var o2 = 0; o2 < 2; o2++) if (Math.cos(orbs[o2].phi) >= 0) drawOrb(orbs[o2]);
      }
    }

    function drawSparks(list, t, fromPath) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var age = t - p.t0;
        if (age < 0 || age > p.life) continue;
        var u = age / p.life;
        var x0, y0, ang;
        if (fromPath) {
          var pt = evalSampled(p.path, p.pAt);
          x0 = pt.x; y0 = pt.y;
          // Throw sparks away from the panel centre.
          ang = Math.atan2(pt.y - panelCy, pt.x - panelCx) + p.ang;
        } else {
          x0 = meetPt.x; y0 = meetPt.y;
          ang = Math.atan2(p.vy, p.vx);
        }
        var spd = fromPath ? p.spd : Math.hypot(p.vx, p.vy);
        var drag = 1 - u * 0.5;
        var dist = spd * (age / 1000) * drag;
        var x = x0 + Math.cos(ang) * dist;
        var y = y0 + Math.sin(ang) * dist;
        var al = 1 - smoother(u);
        var tl = (fromPath ? 10 : 22) * (1 - u);
        var sHue = rainIdx(p.hue + t * 0.25 + (fromPath ? 0 : dist * 0.6));
        ctx.strokeStyle = RAIN_SOFT[sHue];
        ctx.globalAlpha = al * 0.9;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * tl, y - Math.sin(ang) * tl); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = 1;
        stamp(ctx, SPR.rain[sHue], x, y, p.r * 3.0 * (1 - u * 0.4), al);
        ctx.globalAlpha = al;
        ctx.fillStyle = RAIN_SOFT[sHue];
        ctx.beginPath(); ctx.arc(x, y, p.r * 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    var hexCanvas = null, hexDpr = 1;
    function buildHexCanvas() {
      if (hexCanvas) return hexCanvas;
      hexDpr = Math.min(dpr, 1.5);
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(panelW * hexDpr));
      c.height = Math.max(1, Math.round(panelH * hexDpr));
      var hx = c.getContext("2d");
      hx.setTransform(hexDpr, 0, 0, hexDpr, 0, 0);
      hx.save();
      roundedRectPath(hx, 0, 0, panelW, panelH, rad);
      hx.clip();
      var hexR = 24;
      var dx = hexR * 1.5;
      var dy = hexR * Math.sqrt(3);
      var hb = [];
      for (var hbi = 0; hbi < RAIN_N; hbi++) hb.push([]);
      for (var colI = -1; colI * dx <= panelW + hexR * 2; colI++) {
        var hcx = colI * dx;
        var yOff = (colI & 1) ? dy * 0.5 : 0;
        for (var rowI = -1; rowI * dy <= panelH + dy; rowI++) {
          var hcy = rowI * dy + yOff;
          hb[rainIdx((colI * dx + rowI * dy) * 0.75 - 140)].push(hcx, hcy);
        }
      }
      var hexOffX = [hexR, hexR * 0.5, -hexR * 0.5, -hexR, -hexR * 0.5, hexR * 0.5];
      var hexOffY = [0, hexR * 0.8660254, hexR * 0.8660254, 0, -hexR * 0.8660254, -hexR * 0.8660254];
      for (var pass = 0; pass < 2; pass++) {
        hx.lineWidth = pass === 0 ? 5 : 1.6;
        for (var hbj = 0; hbj < RAIN_N; hbj++) {
          var cells = hb[hbj];
          if (!cells.length) continue;
          hx.strokeStyle = pass === 0 ? RAIN[hbj] : RAIN_SOFT[hbj];
          hx.globalAlpha = pass === 0 ? 0.3 : 1;
          hx.beginPath();
          for (var cc2 = 0; cc2 < cells.length; cc2 += 2) {
            var cx0 = cells[cc2], cy0 = cells[cc2 + 1];
            hx.moveTo(cx0 + hexOffX[0], cy0 + hexOffY[0]);
            for (var v = 1; v < 6; v++) hx.lineTo(cx0 + hexOffX[v], cy0 + hexOffY[v]);
            hx.closePath();
          }
          hx.stroke();
        }
      }
      var nIdx = 0;
      for (var colJ = 0; colJ * dx <= panelW + hexR; colJ++) {
        for (var rowJ = 0; rowJ * dy <= panelH + dy; rowJ++) {
          nIdx++;
          if (nIdx % 3 !== 0) continue;
          var nx = colJ * dx + hexR;
          var ny = rowJ * dy + ((colJ & 1) ? dy * 0.5 : 0);
          stamp(hx, SPR.rain[rainIdx((nx + ny) * 0.75 - 140)], nx, ny, 8, 0.85);
        }
      }
      hx.lineCap = "round";
      for (var ci = 0; ci < circuits.length; ci++) {
        var cc = circuits[ci];
        hx.strokeStyle = RAIN_SOFT[rainIdx(cc.hue + 180)];
        hx.globalAlpha = 0.95;
        hx.lineWidth = 2;
        hx.beginPath();
        if (cc.horiz) {
          var y = cc.a * panelH;
          var x1 = cc.b * panelW * 0.6, x2 = x1 + cc.len * panelW;
          hx.moveTo(x1, y); hx.lineTo(x2, y); hx.lineTo(x2 + 10, y + 10);
        } else {
          var x = cc.a * panelW;
          var y1 = cc.b * panelH * 0.6, y2 = y1 + cc.len * panelH;
          hx.moveTo(x, y1); hx.lineTo(x, y2); hx.lineTo(x + 10, y2 + 10);
        }
        hx.stroke();
      }
      hx.restore();
      hexCanvas = c;
      return c;
    }

    var darkHexR = 24, darkHexDx = darkHexR * 1.5, darkHexDy = darkHexR * Math.sqrt(3);
    var darkHexOffX = [darkHexR, darkHexR * 0.5, -darkHexR * 0.5, -darkHexR, -darkHexR * 0.5, darkHexR * 0.5];
    var darkHexOffY = [0, darkHexR * 0.8660254, darkHexR * 0.8660254, 0, -darkHexR * 0.8660254, -darkHexR * 0.8660254];
    var darkHexCells = null, darkHexNodes = null, darkHexBuckets = null;
    function ensureDarkHexGeom() {
      if (darkHexCells) return;
      darkHexCells = [];
      darkHexBuckets = [];
      for (var bi = 0; bi < RAIN_N; bi++) darkHexBuckets.push([]);
      for (var colI = -1; colI * darkHexDx <= panelW + darkHexR * 2; colI++) {
        var hcx = colI * darkHexDx;
        var yOff = (colI & 1) ? darkHexDy * 0.5 : 0;
        for (var rowI = -1; rowI * darkHexDy <= panelH + darkHexDy; rowI++) {
          var hcy = rowI * darkHexDy + yOff;
          darkHexCells.push({ x: hcx, y: hcy, baseHue: (colI * darkHexDx + rowI * darkHexDy) * 0.75 });
        }
      }
      darkHexCells.sort(function (a, b) { return a.y - b.y; });
      darkHexNodes = [];
      var nIdx = 0;
      for (var colJ = 0; colJ * darkHexDx <= panelW + darkHexR; colJ++) {
        for (var rowJ = 0; rowJ * darkHexDy <= panelH + darkHexDy; rowJ++) {
          nIdx++;
          if (nIdx % 3 !== 0) continue;
          var nx = colJ * darkHexDx + darkHexR;
          var ny = rowJ * darkHexDy + ((colJ & 1) ? darkHexDy * 0.5 : 0);
          darkHexNodes.push({ x: nx, y: ny, nIdx: nIdx, baseHue: (nx + ny) * 0.75 });
        }
      }
      darkHexNodes.sort(function (a, b) { return a.y - b.y; });
    }
    function drawHexHoloDark(t, scanY) {
      var holoIn = smoother(clamp01((t - SCAN_START) / 160));
      var holoOut = 1 - smoother(clamp01((t - SCAN_END + 60) / 520));
      var holoA = holoIn * holoOut;
      if (holoA <= 0.005) return;
      var clipH = Math.min(panelH, Math.max(0, scanY - f.t));
      if (clipH <= 0.5) return;
      if (qTier >= 2) {
        var hc = buildHexCanvas();
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = holoA;
        var sh = Math.min(hc.height, Math.max(1, Math.round(clipH * hexDpr)));
        ctx.drawImage(hc, 0, 0, hc.width, sh, f.l, f.t, panelW, sh / hexDpr);
        ctx.restore();
        return;
      }
      ensureDarkHexGeom();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.beginPath();
      ctx.rect(f.l, f.t, panelW, clipH);
      ctx.clip();

      var hueShift = t * 0.12;
      for (var bz = 0; bz < RAIN_N; bz++) darkHexBuckets[bz].length = 0;
      var limY = clipH + darkHexR + 6;
      for (var ci = 0; ci < darkHexCells.length; ci++) {
        var cell = darkHexCells[ci];
        if (cell.y > limY) break;
        darkHexBuckets[rainIdx(cell.baseHue - hueShift)].push(f.l + cell.x, f.t + cell.y);
      }
      var hasP2D = typeof Path2D !== "undefined";
      if (hasP2D) {
        var paths = [];
        for (var hbj = 0; hbj < RAIN_N; hbj++) {
          var cells = darkHexBuckets[hbj];
          if (!cells.length) { paths.push(null); continue; }
          var p2 = new Path2D();
          for (var cc2 = 0; cc2 < cells.length; cc2 += 2) {
            var cx0 = cells[cc2], cy0 = cells[cc2 + 1];
            p2.moveTo(cx0 + darkHexOffX[0], cy0 + darkHexOffY[0]);
            p2.lineTo(cx0 + darkHexOffX[1], cy0 + darkHexOffY[1]);
            p2.lineTo(cx0 + darkHexOffX[2], cy0 + darkHexOffY[2]);
            p2.lineTo(cx0 + darkHexOffX[3], cy0 + darkHexOffY[3]);
            p2.lineTo(cx0 + darkHexOffX[4], cy0 + darkHexOffY[4]);
            p2.lineTo(cx0 + darkHexOffX[5], cy0 + darkHexOffY[5]);
            p2.closePath();
          }
          paths.push(p2);
        }
        ctx.lineWidth = 5;
        ctx.globalAlpha = holoA * 0.3;
        for (var p0 = 0; p0 < RAIN_N; p0++) {
          if (!paths[p0]) continue;
          ctx.strokeStyle = RAIN[p0];
          ctx.stroke(paths[p0]);
        }
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = holoA;
        for (var p1 = 0; p1 < RAIN_N; p1++) {
          if (!paths[p1]) continue;
          ctx.strokeStyle = RAIN_SOFT[p1];
          ctx.stroke(paths[p1]);
        }
      } else {
        for (var pass = 0; pass < 2; pass++) {
          ctx.lineWidth = pass === 0 ? 5 : 1.6;
          ctx.globalAlpha = holoA * (pass === 0 ? 0.3 : 1);
          for (var hbj2 = 0; hbj2 < RAIN_N; hbj2++) {
            var cells2 = darkHexBuckets[hbj2];
            if (!cells2.length) continue;
            ctx.strokeStyle = pass === 0 ? RAIN[hbj2] : RAIN_SOFT[hbj2];
            ctx.beginPath();
            for (var cc3 = 0; cc3 < cells2.length; cc3 += 2) {
              var cx1 = cells2[cc3], cy1 = cells2[cc3 + 1];
              ctx.moveTo(cx1 + darkHexOffX[0], cy1 + darkHexOffY[0]);
              for (var v = 1; v < 6; v++) ctx.lineTo(cx1 + darkHexOffX[v], cy1 + darkHexOffY[v]);
              ctx.closePath();
            }
            ctx.stroke();
          }
        }
      }

      // Glowing nodes where hexes meet, twinkling gently.
      for (var ni = 0; ni < darkHexNodes.length; ni++) {
        var nd = darkHexNodes[ni];
        if (nd.y > clipH) break;
        var twk = 0.5 + 0.5 * Math.sin(t * 0.012 + nd.nIdx);
        stamp(ctx, SPR.rain[rainIdx(nd.baseHue - hueShift)], f.l + nd.x, f.t + nd.y, 8, holoA * (0.5 + 0.5 * twk));
      }

      // Circuit traces running across the hologram.
      ctx.lineCap = "round";
      ctx.lineWidth = 2;
      ctx.globalAlpha = holoA * 0.95;
      for (var c = 0; c < circuits.length; c++) {
        var cc = circuits[c];
        ctx.strokeStyle = RAIN_SOFT[rainIdx(cc.hue + t * 0.15)];
        ctx.beginPath();
        if (cc.horiz) {
          var y = f.t + cc.a * panelH;
          if (y > scanY) continue;
          var x1 = f.l + cc.b * panelW * 0.6, x2 = x1 + cc.len * panelW;
          ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.lineTo(x2 + 10, y + 10);
        } else {
          var x = f.l + cc.a * panelW;
          var y1 = f.t + cc.b * panelH * 0.6, y2 = y1 + cc.len * panelH;
          if (y1 > scanY) continue;
          y2 = Math.min(y2, scanY);
          ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.lineTo(x + 10, y2 + 10);
        }
        ctx.stroke();
      }

      // Energy wash trailing the scanline.
      if (scanY < f.b + 40) {
        var wTop = Math.max(f.t, scanY - 120);
        var wash = ctx.createLinearGradient(0, wTop, 0, scanY);
        wash.addColorStop(0, "rgba(90,40,255,0)");
        wash.addColorStop(0.55, "hsla(" + ((t * 0.2) % 360).toFixed(0) + ",100%,55%," + (0.2 * holoA).toFixed(3) + ")");
        wash.addColorStop(1, "hsla(" + ((t * 0.2 + 120) % 360).toFixed(0) + ",100%,58%," + (0.45 * holoA).toFixed(3) + ")");
        ctx.globalAlpha = 1;
        ctx.fillStyle = wash;
        ctx.fillRect(f.l, wTop, panelW, Math.max(0, scanY - wTop));
      }
      ctx.restore();
    }

    function drawHexHolo(t, scanY) {
      if (!stormTheme) { drawHexHoloDark(t, scanY); return; }
      var holoIn = smoother(clamp01((t - SCAN_START) / 160));
      var holoOut = 1 - smoother(clamp01((t - SCAN_END + 60) / 520));
      var holoA = holoIn * holoOut;
      if (holoA <= 0.005) return;
      var hc = buildHexCanvas();
      var clipH = Math.min(panelH, Math.max(0, scanY - f.t));
      if (clipH <= 0.5) return;
      ctx.save();
      ctx.globalCompositeOperation = platinumBlend();
      ctx.globalAlpha = holoA * 0.22;
      var sh = Math.min(hc.height, Math.max(1, Math.round(clipH * hexDpr)));
      ctx.drawImage(hc, 0, 0, hc.width, sh, f.l, f.t, panelW, clipH);
      if (scanY < f.b + 40) {
        roundedRectPath(ctx, f.l, f.t, panelW, panelH, rad);
        ctx.clip();
        var topY = Math.max(f.t, scanY - 120);
        var wash = ctx.createLinearGradient(0, topY, 0, scanY);
        wash.addColorStop(0, "rgba(90,40,255,0)");
        wash.addColorStop(0.55, "hsla(" + ((t * 0.2) % 360).toFixed(0) + ",100%,55%," + (0.05 * holoA).toFixed(3) + ")");
        wash.addColorStop(1, "hsla(" + ((t * 0.2 + 120) % 360).toFixed(0) + ",100%,58%," + (0.10 * holoA).toFixed(3) + ")");
        ctx.globalAlpha = 1;
        ctx.fillStyle = wash;
        ctx.fillRect(f.l, topY, panelW, Math.max(0, scanY - topY));
      }
      ctx.restore();
    }

    var chipNodes = chips.querySelectorAll(".albie2-chip");

    // -----------------------------------------------------------------------
    // v8 cartoon Albie: side profile with a separate shoulder-mounted toy launcher.
    // He swings between measured targets, changes lower corners halfway through,
    // and each rainbow blast lands as a firework that reveals its item.
    // -----------------------------------------------------------------------
    var sideArt = null; // v4: launcher atlas is not loaded or drawn.
    var thinkArtImg = loadThinkArt();

    // Show timing (ms). Beam/collision/scan timing above is unchanged.
    var SHOW_IN = 1560, SHOW_READY = 1940;
    var SHOT_FIRST = 2200, SHOT_LAST_FIRE = 3910, BLAST_FLIGHT = 220;
    var shotFlight = stormTheme ? 250 : BLAST_FLIGHT;
    var ZIP_START = 4220, ZIP_END = 4640;
    var INTRO_END = 4680;

    // Targets: every prompt chip (count differs per site), then the search bar.
    // The conversation and message box simply fade in.
    var shotNodes = [];
    for (var sc = 0; sc < chipNodes.length; sc++) shotNodes.push(chipNodes[sc]);
    shotNodes.push(searchForm);
    var shotCount = shotNodes.length;
    // Switch corners after the first half of the targets.
    var SWITCH_SHOT = shotCount > 1 ? Math.ceil(shotCount / 2) : -1;
    var shotWeights = 0;
    var shots = [];
    for (var sw = 1; sw < shotCount; sw++) shotWeights += sw === SWITCH_SHOT ? 1.5 : 1;
    var elapsedShots = 0;
    for (var sn = 0; sn < shotCount; sn++) {
      if (sn > 0) elapsedShots += sn === SWITCH_SHOT ? 1.5 : 1;
      var fireAt = SHOT_FIRST + (shotWeights ? (SHOT_LAST_FIRE - SHOT_FIRST) * elapsedShots / shotWeights : 0);
      shots.push({ node: shotNodes[sn], fire: fireAt, land: fireAt + shotFlight,
                   side: SWITCH_SHOT > 0 && sn >= SWITCH_SHOT ? 1 : 0,
                   hue: sn * (360 / Math.max(1, shotCount)) });
    }
    // Keep every flight shorter than the gap if a site supplies many more targets.
    for (var sf = 0; sf < shots.length - 1; sf++) {
      shots[sf].land = shots[sf].fire + Math.min(shotFlight, (shots[sf + 1].fire - shots[sf].fire) * 0.66);
    }

    // Perimeter path of the panel for the ripples.
    var perim = (function () {
      var rr = Math.min(rad, panelW / 2, panelH / 2);
      var pts = [], N = 220;
      var straightW = panelW - 2 * rr, straightH = panelH - 2 * rr, arc = Math.PI * rr / 2;
      var total = 2 * straightW + 2 * straightH + 4 * arc;
      for (var i = 0; i < N; i++) {
        var dd = (i / N) * total, x, y;
        if (dd < straightW) { x = f.l + rr + dd; y = f.t; }
        else if ((dd -= straightW) < arc) { var a1 = -Math.PI / 2 + (dd / arc) * Math.PI / 2; x = f.r - rr + Math.cos(a1) * rr; y = f.t + rr + Math.sin(a1) * rr; }
        else if ((dd -= arc) < straightH) { x = f.r; y = f.t + rr + dd; }
        else if ((dd -= straightH) < arc) { var a2 = (dd / arc) * Math.PI / 2; x = f.r - rr + Math.cos(a2) * rr; y = f.b - rr + Math.sin(a2) * rr; }
        else if ((dd -= arc) < straightW) { x = f.r - rr - dd; y = f.b; }
        else if ((dd -= straightW) < arc) { var a3 = Math.PI / 2 + (dd / arc) * Math.PI / 2; x = f.l + rr + Math.cos(a3) * rr; y = f.b - rr + Math.sin(a3) * rr; }
        else if ((dd -= arc) < straightH) { x = f.l; y = f.b - rr - dd; }
        else { dd -= straightH; var a4 = Math.PI + (dd / arc) * Math.PI / 2; x = f.l + rr + Math.cos(a4) * rr; y = f.t + rr + Math.sin(a4) * rr; }
        pts.push({ x: x, y: y, u: i / N });
      }
      return pts;
    })();

    // Firework embers and bursts, in intro-timeline ms so they can linger after settle.
    var embers = [];
    var bursts = [];
    var ripples = [];
    var landed = [];
    function spawnBurst(x, y, tLand, hue) {
      // v4: no firework landings, embers or impact bursts.
      return;
      var fw = Math.max(0.78, Math.min(1.3, panelW / 370));
      var emberN = qTier >= 2 ? 14 : ((stormTheme && qTier === 1) ? 22 : 36);
      for (var i = 0; i < emberN; i++) {
        var ang = (i / emberN) * Math.PI * 2 + rnd() * 0.16;
        var spd = (130 + rnd() * 210) * fw;
        embers.push({
          x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 20,
          t0: tLand, life: 1300 + rnd() * 650, hue: hue + i * 10 + rnd() * 20,
          r: 1.5 + rnd() * 1.9, tw: rnd() * Math.PI * 2
        });
      }
    }

    function measure(node) {
      var r = node.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    // Albie's standing spots: lower corners of the panel, above the message box.
    var headAvRect = headAv.getBoundingClientRect();
    var cachedHx = headAvRect.width ? headAvRect.left + headAvRect.width / 2 : f.l + 30;
    var cachedHy = headAvRect.height ? headAvRect.top + headAvRect.height / 2 : f.t + 28;
    for (var smi = 0; smi < shots.length; smi++) shots[smi].to = measure(shots[smi].node);
    var albieH = Math.min(150, panelH * 0.27, panelW * 0.40);
    var cornerInset = Math.max(albieH * 0.36 + 6, panelW * 0.19);
    var leftStand = f.l + cornerInset, rightStand = f.r - cornerInset;
    var standY = f.b - Math.max(58, panelH * 0.20); // lower corners, raised slightly for clearer diagonal aiming
    // v9: complete side-profile aiming poses (down, low, mid, steep), each with feet anchor, muzzle and barrel angle.
    var POSE_BODY = 440;
    var POSES = [
      { name: "down", sx: 0, sy: 23, w: 340, h: 488, ax: 105.9, ay: 487.5, mx: 215.0, my: -138.1, ang: 0.8132 },
      { name: "low", sx: 346, sy: 23, w: 409, h: 488, ax: 117.0, ay: 487.6, mx: 264.2, my: -394.1, ang: -0.2766 },
      { name: "mid", sx: 761, sy: 47, w: 295, h: 464, ax: 136.9, ay: 463.1, mx: 160.0, my: -439.0, ang: -0.9143 },
      { name: "steep", sx: 1062, sy: 0, w: 299, h: 511, ax: 154.6, ay: 510.5, mx: 99.3, my: -494.3, ang: -1.2697 }
    ];

    function shotDirection(shot) {
      var q = shot.to || measure(shot.node);
      var baseX = shot.side === 0 ? leftStand : rightStand;
      if (!q) return shot.side === 0 ? 1 : -1;
      var px = baseX + (shot.side === 0 ? 1 : -1) * albieH * 0.025;
      return q.x >= px ? 1 : -1;
    }

    function drawEmbersAndRipples(t, fade) {
      ctx.save();
      ctx.globalCompositeOperation = platinumBlend();
      // Perimeter ripples: rainbow lines resonating around the chat box edge.
      var ripStep = qTier >= 2 ? 2 : 1;
      for (var r = 0; r < ripples.length; r++) {
        var rp = ripples[r];
        var age = t - rp.t0;
        if (age < 0 || age > 2300) continue;
        var env = Math.min(1, age / 120) * (1 - smoother(clamp01((age - 1500) / 800)));
        if (env <= 0.01) continue;
        var phase = age * 0.006;
        var startPass = qTier >= 2 ? 1 : 0;
        if (stormTheme) {
          for (var pass = 0; pass < 2; pass++) {
            ctx.lineWidth = pass === 0 ? 7 : 2.4;
            var prev = null;
            for (var i = 0; i <= perim.length; i++) {
              var p = perim[i % perim.length];
              var wave = Math.sin(p.u * Math.PI * 2 * 5 - phase * 2 + r);
              var hue = rainIdx(p.u * 360 * 2 + rp.hue + age * 0.25);
              var amp = (pass === 0 ? 0.35 : 0.95) * env * fade * (0.55 + 0.45 * wave);
              ctx.strokeStyle = pass === 0 ? RAIN[hue] : RAIN_SOFT[hue];
              ctx.globalAlpha = Math.max(0, amp);
              if (prev) {
                ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(p.x, p.y); ctx.stroke();
              }
              prev = p;
            }
          }
        } else {
          for (var pass = startPass; pass < 2; pass++) {
            ctx.lineWidth = pass === 0 ? 7 : 2.4;
            var baseAmp = (pass === 0 ? 0.35 : 0.95) * env * fade;
            var prev = perim[0];
            var runHue = -1, runAq = -1, runOpen = false;
            for (var i = ripStep; i <= perim.length; i += ripStep) {
              var p = perim[i % perim.length];
              var wave = Math.sin(p.u * Math.PI * 2 * 5 - phase * 2 + r);
              var hue = rainIdx(p.u * 360 * 2 + rp.hue + age * 0.25);
              var amp = Math.max(0, baseAmp * (0.55 + 0.45 * wave));
              var aq = Math.round(amp * 24);
              if (hue !== runHue || aq !== runAq) {
                if (runOpen) ctx.stroke();
                ctx.strokeStyle = pass === 0 ? RAIN[hue] : RAIN_SOFT[hue];
                ctx.globalAlpha = aq / 24;
                ctx.beginPath();
                ctx.moveTo(prev.x, prev.y);
                ctx.lineTo(p.x, p.y);
                runHue = hue; runAq = aq; runOpen = true;
              } else {
                ctx.lineTo(p.x, p.y);
              }
              prev = p;
            }
            if (runOpen) ctx.stroke();
          }
        }
      }
      // Firework bursts: two rainbow chrysanthemums and expanding coloured rings.
      var fwScale = Math.max(0.78, Math.min(1.3, panelW / 370));
      for (var b = 0; b < bursts.length; b++) {
        var bu = bursts[b];
        var ba = t - bu.t0;
        if (ba < 0 || ba > 1000) continue;
        var bp2 = ba / 1000;
        var bfade = (1 - smoother(clamp01((ba - 180) / 820))) * fade;
        var glowFade = 1 - smoother(clamp01(ba / 380));
        stamp(ctx, SPR.rain[rainIdx(bu.hue)], bu.x, bu.y, lerp(14, 62 * fwScale, easeOut(clamp01(ba / 380))), glowFade * 0.65 * fade);
        ctx.lineCap = "round";

        // Two thin, segmented rainbow shock rings; local to each landing.
        for (var ring = 0; ring < 2; ring++) {
          var ringT = (ba - ring * 110) / 650;
          if (ringT <= 0 || ringT >= 1) continue;
          var radius = lerp(10, (ring === 0 ? 112 : 76) * fwScale, easeOut(ringT));
          ctx.globalAlpha = (1 - smoother(ringT)) * 0.65 * fade;
          ctx.lineWidth = (ring === 0 ? 2.6 : 1.8) * (1 - ringT) + 0.6;
          for (var seg = 0; seg < 12; seg++) {
            var sa = seg * Math.PI / 6 + (ring ? -1 : 1) * ringT * 0.7;
            ctx.strokeStyle = RAIN[rainIdx(bu.hue + seg * 30 + ba * 0.1)];
            ctx.beginPath();
            ctx.arc(bu.x, bu.y, radius, sa, sa + Math.PI / 6 * 0.72);
            ctx.stroke();
          }
        }

        for (var layer = 0; layer < 2; layer++) {
          var count = qTier >= 2 ? (layer === 0 ? 16 : 10) : (layer === 0 ? 24 : 14);
          var delay = layer * 70;
          var lp = clamp01((ba - delay) / (1000 - delay));
          if (ba < delay) continue;
          var expand = 1 - Math.exp(-5.2 * lp);
          var tailP = Math.max(0, lp - 0.25);
          var expandTail = 1 - Math.exp(-5.2 * tailP);
          if (stormTheme) {
            for (var rs = 0; rs < count; rs++) {
              var rang = (rs / count) * Math.PI * 2 + bu.hue * 0.01 + layer * 0.19;
              var reachMax = (layer === 0 ? (rs % 2 ? 96 : 120) : 61) * fwScale;
              var r1 = 6 + reachMax * expand;
              var r0 = 6 + reachMax * expandTail;
              var drop1 = 34 * fwScale * lp * lp;
              var drop0 = 34 * fwScale * tailP * tailP;
              var cx = Math.cos(rang), cy = Math.sin(rang);
              var x0 = bu.x + cx * r0, y0 = bu.y + cy * r0 + drop0;
              var x1 = bu.x + cx * r1, y1 = bu.y + cy * r1 + drop1;
              var xm = bu.x + cx * (r0 + r1) * 0.5, ym = bu.y + cy * (r0 + r1) * 0.5 + (drop0 + drop1) * 0.35;
              var rh = rainIdx(bu.hue + rs * (360 / count) + layer * 150 + ba * 0.08);
              if (qTier <= 1) {
                ctx.strokeStyle = RAIN[rh];
                ctx.globalAlpha = bfade * 0.32;
                ctx.lineWidth = (layer === 0 ? 6.5 : 4.5) * (1 - lp) + 1;
                ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xm, ym, x1, y1); ctx.stroke();
              }
              ctx.strokeStyle = RAIN_SOFT[rh];
              ctx.globalAlpha = bfade * 0.95;
              ctx.lineWidth = (layer === 0 ? 2.5 : 1.8) * (1 - lp) + 0.6;
              ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xm, ym, x1, y1); ctx.stroke();
              if (rs % 2 === 0) {
                var twinkle = 0.65 + 0.35 * Math.sin(ba * 0.025 + rs * 2.1);
                stamp(ctx, SPR.rain[rh], x1, y1, (layer === 0 ? 8 : 6) * (1 - lp * 0.5), bfade * twinkle);
              }
            }
          } else {
            var drop1 = 34 * fwScale * lp * lp;
            var drop0 = 34 * fwScale * tailP * tailP;
            var dropM = (drop0 + drop1) * 0.35;
            var rayPts = [];
            for (var rs = 0; rs < count; rs++) {
              var rang = (rs / count) * Math.PI * 2 + bu.hue * 0.01 + layer * 0.19;
              var reachMax = (layer === 0 ? (rs % 2 ? 96 : 120) : 61) * fwScale;
              var r1 = 6 + reachMax * expand;
              var r0 = 6 + reachMax * expandTail;
              var rM = (r0 + r1) * 0.5;
              var cx = Math.cos(rang), cy = Math.sin(rang);
              rayPts.push(
                bu.x + cx * r0, bu.y + cy * r0 + drop0,
                bu.x + cx * rM, bu.y + cy * rM + dropM,
                bu.x + cx * r1, bu.y + cy * r1 + drop1,
                rainIdx(bu.hue + rs * (360 / count) + layer * 150 + ba * 0.08)
              );
            }
            if (qTier === 0 || (!stormTheme && qTier === 1)) {
              ctx.globalAlpha = bfade * 0.32;
              ctx.lineWidth = (layer === 0 ? 6.5 : 4.5) * (1 - lp) + 1;
              for (var ri0 = 0; ri0 < rayPts.length; ri0 += 7) {
                ctx.strokeStyle = RAIN[rayPts[ri0 + 6]];
                ctx.beginPath(); ctx.moveTo(rayPts[ri0], rayPts[ri0 + 1]); ctx.quadraticCurveTo(rayPts[ri0 + 2], rayPts[ri0 + 3], rayPts[ri0 + 4], rayPts[ri0 + 5]); ctx.stroke();
              }
            }
            ctx.globalAlpha = bfade * 0.95;
            ctx.lineWidth = (layer === 0 ? 2.5 : 1.8) * (1 - lp) + 0.6;
            for (var ri1 = 0; ri1 < rayPts.length; ri1 += 7) {
              ctx.strokeStyle = RAIN_SOFT[rayPts[ri1 + 6]];
              ctx.beginPath(); ctx.moveTo(rayPts[ri1], rayPts[ri1 + 1]); ctx.quadraticCurveTo(rayPts[ri1 + 2], rayPts[ri1 + 3], rayPts[ri1 + 4], rayPts[ri1 + 5]); ctx.stroke();
            }
            var tipRad = (layer === 0 ? 8 : 6) * (1 - lp * 0.5);
            for (var rs2 = 0; rs2 < count; rs2 += 2) {
              var rOff = rs2 * 7;
              var twinkle = 0.65 + 0.35 * Math.sin(ba * 0.025 + rs2 * 2.1);
              stamp(ctx, SPR.rain[rayPts[rOff + 6]], rayPts[rOff + 4], rayPts[rOff + 5], tipRad, bfade * twinkle);
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      // Embers: drift out, droop under gravity and twinkle as they fade.
      if (stormTheme) {
        for (var e = 0; e < embers.length; e++) {
          var em = embers[e];
          var ea = t - em.t0;
          if (ea < 0 || ea > em.life) continue;
          var s = ea / 1000;
          var drag = (1 - Math.exp(-2.2 * s)) / 2.2;
          var ex = em.x + em.vx * drag;
          var ey = em.y + em.vy * drag + 0.5 * 70 * s * s; // droop
          var u = ea / em.life;
          var tw = 0.65 + 0.35 * Math.sin(em.tw + ea * 0.03);
          var al = (1 - smoother(u)) * tw * fade;
          var hi = rainIdx(em.hue);
          var sPrev = Math.max(0, s - 0.11);
          var dragP = (1 - Math.exp(-2.2 * sPrev)) / 2.2;
          var px2 = em.x + em.vx * dragP, py2 = em.y + em.vy * dragP + 0.5 * 70 * sPrev * sPrev;
          ctx.globalAlpha = al * 0.8;
          ctx.strokeStyle = RAIN[hi];
          ctx.lineWidth = em.r * 1.1;
          ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(ex, ey); ctx.stroke();
          stamp(ctx, SPR.rain[hi], ex, ey, em.r * 3.6, al);
          if (!stormTheme) {
            ctx.globalAlpha = al;
            ctx.fillStyle = RAIN_SOFT[hi];
            ctx.beginPath(); ctx.arc(ex, ey, em.r * 0.7, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else {
        if (embers.length) {
          var liveEmbers = [];
          for (var e = 0; e < embers.length; e++) {
            var em = embers[e];
            var ea = t - em.t0;
            if (ea < 0 || ea > em.life) continue;
            var s = ea / 1000;
            var drag = (1 - Math.exp(-2.2 * s)) / 2.2;
            var ex = em.x + em.vx * drag;
            var ey = em.y + em.vy * drag + 35 * s * s; // droop
            var u = ea / em.life;
            var tw = 0.65 + 0.35 * Math.sin(em.tw + ea * 0.03);
            var al = (1 - smoother(u)) * tw * fade;
            if (al <= 0.004) continue;
            var hi = rainIdx(em.hue);
            var sPrev = Math.max(0, s - 0.11);
            var dragP = (1 - Math.exp(-2.2 * sPrev)) / 2.2;
            liveEmbers.push(ex, ey, em.x + em.vx * dragP, em.y + em.vy * dragP + 35 * sPrev * sPrev, al, hi, em.r);
          }
          if (liveEmbers.length) {
            ctx.lineCap = "round";
            for (var e1 = 0; e1 < liveEmbers.length; e1 += 7) {
              ctx.globalAlpha = liveEmbers[e1 + 4] * 0.8;
              ctx.strokeStyle = RAIN[liveEmbers[e1 + 5]];
              ctx.lineWidth = liveEmbers[e1 + 6] * 1.1;
              ctx.beginPath(); ctx.moveTo(liveEmbers[e1 + 2], liveEmbers[e1 + 3]); ctx.lineTo(liveEmbers[e1], liveEmbers[e1 + 1]); ctx.stroke();
            }
            for (var e2 = 0; e2 < liveEmbers.length; e2 += 7) {
              stamp(ctx, SPR.rain[liveEmbers[e2 + 5]], liveEmbers[e2], liveEmbers[e2 + 1], liveEmbers[e2 + 6] * 3.6, liveEmbers[e2 + 4]);
            }
            {
              for (var e3 = 0; e3 < liveEmbers.length; e3 += 7) {
                ctx.globalAlpha = liveEmbers[e3 + 4];
                ctx.fillStyle = RAIN_SOFT[liveEmbers[e3 + 5]];
                ctx.beginPath(); ctx.arc(liveEmbers[e3], liveEmbers[e3 + 1], liveEmbers[e3 + 6] * 0.7, 0, Math.PI * 2); ctx.fill();
              }
            }
          }
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function drawCartoonAlbie(t) {
      if (t < SHOW_IN || t > ZIP_END) return;
      var sideReady = sideArt.complete && sideArt.naturalWidth > 0;

      // Slower entrance: glide up from the lower-left corner and settle gently.
      var inP = clamp01((t - SHOW_IN) / (SHOW_READY - SHOW_IN));
      var bounce = smoother(inP);
      var zip = smoother(clamp01((t - ZIP_START) / (ZIP_END - ZIP_START)));
      var hx = cachedHx, hy = cachedHy;

      var idx = 0;
      while (idx < shots.length - 1 && t >= shots[idx].land) idx++;
      var active = shots[idx];
      var prev = idx > 0 ? shots[idx - 1] : null;

      // Halfway through, Albie glides to the opposite lower corner and turns around.
      var moveP = 0, moveLinear = 0;
      if (SWITCH_SHOT > 0) {
        var moveStart = shots[SWITCH_SHOT - 1].land;
        var moveEnd = shots[SWITCH_SHOT].fire - Math.min(100, (shots[SWITCH_SHOT].fire - moveStart) * 0.25);
        moveLinear = clamp01((t - moveStart) / (moveEnd - moveStart));
        moveP = smoother(moveLinear);
      }
      var x = lerp(leftStand, rightStand, moveP);
      var feet = lerp(f.b + albieH * 0.5, standY, bounce);
      feet -= Math.sin(moveP * Math.PI) * 18;
      var settleWobble = inP >= 1 && t < SHOW_READY + 300 ? Math.sin((t - SHOW_READY) / 300 * Math.PI) * 0.035 : 0;

      var recoil = 0, charge = 0;
      var sinceFire = t - active.fire;
      if (prev && sinceFire < 0) sinceFire = t - prev.fire;
      if (sinceFire >= 0 && sinceFire < 260) recoil = 7 * (1 - smoother(sinceFire / 260));
      var untilFire = active.fire - t;
      if (untilFire > 0) {
        var chargeWindow = prev ? Math.max(1, active.fire - prev.land) : active.fire - SHOW_READY;
        charge = clamp01(1 - untilFire / chargeWindow);
      }

      var idle = Math.sin(t * 0.003) * 2.0;
      // Lower the launcher while travelling, then raise it smoothly for the next target.
      var turning = SWITCH_SHOT > 0 && idx === SWITCH_SHOT && t >= prev.land && t < active.fire;
      var size = albieH * (1 - 0.68 * zip);
      var dir = shotDirection(active);
      var turnWidth = 1;
      if (turning) {
        var d0 = shotDirection(prev), d1 = shotDirection(active);
        if (d0 !== d1) {
          // Travel toward the other corner facing the direction of travel, then turn.
          var turnP = clamp01((moveLinear - 0.12) / 0.55);
          dir = turnP < 0.5 ? d0 : d1;
          turnWidth = Math.max(0.12, Math.abs(Math.cos(turnP * Math.PI)));
          if (moveLinear >= 1) { dir = d1; turnWidth = 1; }
        }
      }

      x = lerp(x, hx, zip);
      feet = lerp(feet, hy + size * 0.45, zip) - Math.sin(zip * Math.PI) * 32;
      var alpha = smoother(clamp01(inP / 0.35)) * (1 - smoother(clamp01((zip - 0.75) / 0.25)));

      var target = active.to || measure(active.node);
      var lean = turning ? Math.sin(moveP * Math.PI) * 0.06 : 0;
      lean += recoil * -0.006;
      var originX = x - dir * recoil * 0.25;
      var originY = feet + idle;
      var wobX = 1 + settleWobble, wobY = 1 - settleWobble;
      var k = size / POSE_BODY;

      // Target point expressed in Albie's unrotated pose frame (atlas units, facing right).
      function poseFrame(q) {
        var qx = (q.x - originX) / (dir * turnWidth);
        var qy = q.y - originY;
        var cl = Math.cos(-lean), sl = Math.sin(-lean);
        var rx = (qx * cl - qy * sl) / wobX;
        var ry = (qx * sl + qy * cl) / wobY;
        return { x: rx / k, y: ry / k };
      }
      function wrapPi(a) {
        a = (a + Math.PI) % (Math.PI * 2);
        if (a < 0) a += Math.PI * 2;
        return a - Math.PI;
      }
      // Rotation about the feet that puts the target on this pose's barrel line, muzzle behind the target.
      function solvePose(p, T) {
        var th = p.ang;
        var c = p.mx * -Math.sin(th) + p.my * Math.cos(th);
        var R = Math.hypot(T.x, T.y);
        if (R < 1) return null;
        var beta = Math.atan2(T.y, T.x);
        var v = Math.max(-1, Math.min(1, c / R));
        var best = null;
        var cands = [beta - th - Math.asin(v), beta - th - (Math.PI - Math.asin(v))];
        for (var i = 0; i < 2; i++) {
          var ph = wrapPi(cands[i]);
          var cs = Math.cos(ph), sn = Math.sin(ph);
          var mrx = p.mx * cs - p.my * sn;
          var mry = p.mx * sn + p.my * cs;
          var fwd = (T.x - mrx) * Math.cos(th + ph) + (T.y - mry) * Math.sin(th + ph);
          if (fwd <= 0) continue;
          if (!best || Math.abs(ph) < Math.abs(best.ph)) best = { ph: ph, pose: p };
        }
        return best;
      }
      // Best pose for a target: the one needing the smallest whole-body rotation. Runner-up is kept for crossfades.
      function choosePose(q) {
        var T = poseFrame(q);
        var list = [];
        for (var i = 0; i < POSES.length; i++) {
          var s = solvePose(POSES[i], T);
          if (s) list.push(s);
        }
        if (!list.length) {
          var ang = Math.atan2(T.y, Math.abs(T.x) + 0.001);
          var near = POSES[0];
          for (var j = 1; j < POSES.length; j++) if (Math.abs(POSES[j].ang - ang) < Math.abs(near.ang - ang)) near = POSES[j];
          return [{ ph: ang - near.ang, pose: near }];
        }
        list.sort(function (a, b) { return Math.abs(a.ph) - Math.abs(b.ph); });
        return list;
      }
      function shotPoint(s) {
        if (s.to) return s.to;
        var m = measure(s.node);
        return m ? { x: m.x, y: m.y } : null;
      }
      // A far point along a wanted barrel direction, used while lowering the launcher (no real target).
      function farPoint(angle) {
        var T = { x: Math.cos(angle) * 6000, y: Math.sin(angle) * 6000 };
        // back to world
        var rx = T.x * k * wobX, ry = T.y * k * wobY;
        var cl = Math.cos(lean), sl = Math.sin(lean);
        var qx = rx * cl - ry * sl, qy = rx * sl + ry * cl;
        return { x: originX + qx * dir * turnWidth, y: originY + qy };
      }

      var aimQ = null, aimFrom = null, aimMix = 1;
      var activeQ = shotPoint(active);
      var prevQ = prev ? shotPoint(prev) : null;
      if (t >= active.fire) {
        aimQ = activeQ;
      } else if (!prev) {
        var firstSwing = smoother(clamp01((t - (SHOW_READY - 100)) / (active.fire - 100 - (SHOW_READY - 100))));
        aimFrom = farPoint(-0.10);
        aimQ = activeQ;
        aimMix = firstSwing;
      } else {
        var pause = Math.max(1, active.fire - prev.land);
        var hold = Math.min(90, pause * 0.32);
        if (turning && shotDirection(prev) !== shotDirection(active)) {
          var turnMid = 0.12 + 0.55 * 0.5;
          if (moveLinear < turnMid) {
            aimFrom = prevQ;
            aimQ = farPoint(-0.18);
            aimMix = smoother(moveLinear / turnMid);
          } else {
            aimFrom = farPoint(-0.18);
            aimQ = activeQ;
            var t0 = prev.land + turnMid * (active.fire - hold - prev.land);
            aimMix = smoother((t - t0) / Math.max(1, active.fire - hold - t0));
          }
        } else {
          aimFrom = prevQ;
          aimQ = activeQ;
          aimMix = smoother(clamp01((t - prev.land) / Math.max(1, pause - hold)));
        }
      }
      if (!aimQ) aimQ = farPoint(-Math.PI / 3);
      if (!aimFrom) aimFrom = aimQ;

      // One pose at a time: aim along the straight line between the previous and next aim points.
      var aimNow = { x: lerp(aimFrom.x, aimQ.x, aimMix), y: lerp(aimFrom.y, aimQ.y, aimMix) };
      var pickA = choosePose(aimNow);
      var pickB = pickA;
      // Blend the two solved aims; poses crossfade by weight.
      var weights = {};
      function addW(pick, w) {
        if (w <= 0.001) return;
        var best = pick[0], second = pick[1];
        var share = 0;
        if (second) {
          var gap = Math.abs(second.ph) - Math.abs(best.ph);
          share = 0;
        }
        weights[best.pose.name] = (weights[best.pose.name] || 0) + w * (1 - share);
        if (second && share > 0) weights[second.pose.name] = (weights[second.pose.name] || 0) + w * share;
      }
      addW(pickA, 1 - aimMix);
      addW(pickB, aimMix);
      var phiA = pickA[0].ph, phiB = pickB[0].ph;
      var phi = lerp(phiA, phiB, aimMix);

      // World position of a pose-frame point after the body rotation phi.
      function toWorld(px, py, ph) {
        var cs = Math.cos(ph), sn = Math.sin(ph);
        var rx = (px * cs - py * sn) * k * wobX;
        var ry = (px * sn + py * cs) * k * wobY;
        var cl = Math.cos(lean), sl = Math.sin(lean);
        var qx = rx * cl - ry * sl, qy = rx * sl + ry * cl;
        return { x: originX + qx * dir * turnWidth, y: originY + qy };
      }
      function dirWorld(a) {
        var p0 = toWorld(0, 0, 0);
        var p1 = toWorld(Math.cos(a) * 100, Math.sin(a) * 100, 0);
        return Math.atan2(p1.y - p0.y, p1.x - p0.x);
      }

      var dom = pickB[0];
      if (aimMix < 0.5) dom = pickA[0];
      var domPhi = aimMix < 0.5 ? phiA : phiB;
      // Use the blended rotation for the dominant pose so the muzzle follows the swing.
      var muzzle = toWorld(dom.pose.mx, dom.pose.my, phi);
      var barrelDir = dirWorld(dom.pose.ang + phi);

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.globalCompositeOperation = platinumBlend();
      stamp(ctx, SPR.violet, x, feet, size * 0.34, 0.5 * alpha);
      ctx.restore();

      ctx.save();
      ctx.translate(originX, originY);
      ctx.scale(dir * turnWidth, 1);
      ctx.rotate(lean);
      ctx.scale(wobX, wobY);
      if (sideReady) {
        for (var pi = 0; pi < POSES.length; pi++) {
          var pose = POSES[pi];
          var wgt = weights[pose.name] || 0;
          if (wgt <= 0.01) continue;
          // Each pose uses its own solved rotation, blended toward the shared swing rotation.
          var pphi = phi;
          if (pickA[0].pose === pose || (pickA[1] && pickA[1].pose === pose) || pickB[0].pose === pose || (pickB[1] && pickB[1].pose === pose)) {
            var pa = null, pb = null;
            if (pickA[0].pose === pose) pa = pickA[0].ph; else if (pickA[1] && pickA[1].pose === pose) pa = pickA[1].ph;
            if (pickB[0].pose === pose) pb = pickB[0].ph; else if (pickB[1] && pickB[1].pose === pose) pb = pickB[1].ph;
            if (pa === null) pa = pb;
            if (pb === null) pb = pa;
            pphi = lerp(pa, pb, aimMix);
          }
          ctx.save();
          ctx.globalAlpha = alpha * Math.min(1, wgt);
          ctx.rotate(pphi);
          ctx.drawImage(sideArt, pose.sx, pose.sy, pose.w, pose.h,
            -pose.ax * k, -pose.ay * k, pose.w * k, pose.h * k);
          ctx.restore();
        }
      } else if (avatarImg.complete && avatarImg.naturalWidth) {
        ctx.drawImage(avatarImg, -size * 0.3, -size * 0.8, size * 0.6, size * 0.6);
      }
      ctx.restore();

      // Delicate dotted aiming guide from the muzzle, visible only before the shot.
      if (target && t >= SHOW_READY && t < active.fire && !turning && zip === 0) {
        var guideA = 0.20 + 0.30 * charge;
        ctx.save();
        ctx.globalCompositeOperation = platinumBlend();
        ctx.globalAlpha = alpha * guideA;
        ctx.strokeStyle = RAIN_SOFT[rainIdx(active.hue + t * 0.08)];
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.setLineDash([2, 10]);
        ctx.lineDashOffset = -t * 0.015;
        var gAng = Math.atan2(target.y - muzzle.y, target.x - muzzle.x);
        var gd = Math.hypot(target.x - muzzle.x, target.y - muzzle.y);
        ctx.beginPath();
        ctx.moveTo(muzzle.x + Math.cos(gAng) * 4, muzzle.y + Math.sin(gAng) * 4);
        ctx.lineTo(muzzle.x + Math.cos(gAng) * Math.max(4, gd - 12), muzzle.y + Math.sin(gAng) * Math.max(4, gd - 12));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.globalCompositeOperation = platinumBlend();
      if (charge > 0.01 && t < active.fire) {
        stamp(ctx, SPR.rain[rainIdx(active.hue + t * 0.15)], muzzle.x, muzzle.y, 7 + 13 * charge, alpha * charge * 0.85);
      }
      if (t >= active.fire && t - active.fire < 130) {
        var mf = 1 - (t - active.fire) / 130;
        stamp(ctx, SPR.rain[rainIdx(active.hue)], muzzle.x, muzzle.y, 16 + 18 * mf, mf);
      }
      ctx.restore();
      ctx.restore();

      // Blasts: straight from the muzzle to the measured target centre.
      ctx.save();
      ctx.globalCompositeOperation = platinumBlend();
      for (var b = 0; b < shots.length; b++) {
        var s2 = shots[b];
        var tg = measure(s2.node);
        if (!tg) continue;
        if (t >= s2.fire && t < s2.land) {
          if (!s2.to) s2.to = { x: tg.x, y: tg.y };
          if (!s2.from) s2.from = { x: muzzle.x, y: muzzle.y };
          var u = (t - s2.fire) / (s2.land - s2.fire);
          var bx = lerp(s2.from.x, s2.to.x, u), by = lerp(s2.from.y, s2.to.y, u);
          var ang2 = Math.atan2(s2.to.y - s2.from.y, s2.to.x - s2.from.x);
          for (var kk = 0; kk < 9; kk++) {
            var ku = Math.max(0, u - kk * 0.035);
            var kx = lerp(s2.from.x, s2.to.x, ku), ky = lerp(s2.from.y, s2.to.y, ku);
            stamp(ctx, SPR.rain[rainIdx(s2.hue + kk * 40 + t * 0.4)], kx, ky, 14 - kk * 1.2, 0.9 - kk * 0.09);
          }
          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          ctx.translate(bx, by);
          ctx.rotate(ang2);
          ctx.fillStyle = RAIN_SOFT[rainIdx(s2.hue)];
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(10, 0); ctx.quadraticCurveTo(4, -5.5, -6, -4.5);
          ctx.lineTo(-6, 4.5); ctx.quadraticCurveTo(4, 5.5, 10, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#FFE45C";
          ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(-11, -8); ctx.lineTo(-8, -2); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(-11, 8); ctx.lineTo(-8, 2); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        if (t >= s2.land && !s2.done) {
          s2.done = true;
          var land = s2.to || tg;
          spawnBurst(land.x, land.y, s2.land, s2.hue);
        }
      }
      ctx.restore();
    }


    // v4 calm thinking Albie. No weapon. Thoughts leave from his head.
    var thoughtFlights = [];
    var thoughtHead = { x: (f.l + f.r) / 2, y: f.t + panelH * 0.55 };
    var THOUGHT_FIRST_DRAW = 1800;
    function thoughtLayout() {
      var aspect = (thinkArtImg.naturalWidth && thinkArtImg.naturalHeight) ? thinkArtImg.naturalWidth / thinkArtImg.naturalHeight : 384 / 476;
      var hgt = Math.min(178, panelH * 0.32, panelW * 0.52);
      var wid = hgt * aspect;
      var cx = (f.l + f.r) / 2;
      var bottom = f.b - Math.max(8, panelH * 0.018);
      var headX = cx + wid * (0.46 - 0.5);
      var headY = bottom - hgt + hgt * 0.30;
      return { aspect: aspect, hgt: hgt, wid: wid, cx: cx, bottom: bottom, headX: headX, headY: headY };
    }
    function thoughtHeadPoint() {
      var L = thoughtLayout();
      thoughtHead = { x: L.headX, y: L.headY };
      return thoughtHead;
    }
    thoughtHeadPoint();

    function drawThinkingAlbie(t) {
      if (t < SHOW_IN || t > ZIP_END + 40) return;
      var L = thoughtLayout();
      var inP = smoother(clamp01((t - SHOW_IN) / (SHOW_READY - SHOW_IN)));
      var zip = smoother(clamp01((t - ZIP_START) / (ZIP_END - ZIP_START)));
      var alpha = smoother(clamp01(inP / 0.55)) * (1 - smoother(clamp01((zip - 0.72) / 0.28)));
      if (alpha <= 0.01) return;
      var scale = (0.86 + 0.14 * inP) * (1 - 0.74 * zip);
      var bob = Math.sin(t * 0.0026) * 1.6 * (1 - zip);
      var cx = lerp(L.cx, cachedHx, zip);
      var bottom = lerp(L.bottom, cachedHy + L.hgt * 0.18, zip) + bob;
      var hgt = L.hgt * scale;
      var wid = L.wid * scale;
      var top = bottom - hgt;
      var headX = cx + wid * (0.46 - 0.5);
      var headY = top + hgt * 0.30;
      thoughtHead = { x: headX, y: headY };

      var glow = 0.34 + 0.08 * Math.sin(t * 0.0032);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var grd = ctx.createRadialGradient(headX, headY, 2, headX, headY, hgt * 0.42);
      grd.addColorStop(0, "rgba(186,214,255," + (0.42 * glow * alpha).toFixed(3) + ")");
      grd.addColorStop(0.45, "rgba(150,170,255," + (0.16 * glow * alpha).toFixed(3) + ")");
      grd.addColorStop(1, "rgba(120,140,255,0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(headX, headY, hgt * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (thinkArtImg.complete && thinkArtImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(thinkArtImg, cx - wid / 2, top, wid, hgt);
        ctx.restore();
      } else if (avatarImg.complete && avatarImg.naturalWidth) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(avatarImg, cx - hgt * 0.28, top, hgt * 0.56, hgt * 0.56);
        ctx.restore();
      }
    }

    function drawThoughtDots(t) {
      if (!thoughtFlights.length || t < THOUGHT_FIRST_DRAW || t > ZIP_START) return;
      ctx.save();
      for (var i = 0; i < thoughtFlights.length; i++) {
        var fl = thoughtFlights[i];
        var u = (t - fl.t0) / fl.dur;
        if (u <= 0 || u >= 1.05) continue;
        var fade = Math.min(1, u / 0.12) * (1 - smoother(clamp01((u - 0.62) / 0.38)));
        if (fade <= 0.02) continue;
        for (var d = 0; d < 3; d++) {
          var du = clamp01(u - 0.06 - d * 0.10);
          var e = 1 - Math.pow(1 - du, 2.2);
          var x = lerp(fl.x0, fl.x1, e);
          var y = lerp(fl.y0, fl.y1, e) - Math.sin(e * Math.PI) * 10;
          var rad = (7.4 - d * 1.8) * (0.8 + 0.2 * (1 - e));
          ctx.globalAlpha = fade * (0.88 - d * 0.18);
          ctx.fillStyle = "rgba(244,248,255,0.96)";
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1.6, rad), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = fade * 0.55;
          ctx.strokeStyle = "rgba(125,249,255,0.95)";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function releaseLayer(c) {
      if (c) { c.width = 0; c.height = 0; }
    }
    if (!stormTheme) {
      releaseDarkLayers = function () {
        releaseLayer(darkVeilCanvas); releaseLayer(darkVeilCutCanvas); releaseLayer(hexCanvas);
        darkVeilCanvas = null; darkVeilCutCanvas = null; hexCanvas = null;
        darkHexCells = null; darkHexNodes = null; darkHexBuckets = null;
      };
    }

    runShapeLoop(function (rawWall, now) {
      if (rawWall > 0 && qLastNow > 0) {
        var fdt = now - qLastNow;
        if (qSamples.length < 10) {
          qSamples.push(fdt);
          if (qSamples.length === 3 && stormTheme && !hexCanvas) {
            buildHexCanvas();
          }
          if (qSamples.length === 10) {
            var sorted = qSamples.slice().sort(function (a, b) { return a - b; });
            var med = sorted[5];
            var slow28 = 0, slow34 = 0;
            for (var qi = 0; qi < sorted.length; qi++) {
              if (sorted[qi] > 28) slow28++;
              if (sorted[qi] > 34) slow34++;
            }
            if (med > 32 || slow34 >= 4) applyQualityTier(2);
            else if (med > 21 || slow28 >= 3) applyQualityTier(1);
          }
        } else if (qTier < 2) {
          var streakLim = (!stormTheme && qTier === 1) ? 38 : 28;
          var streakNeed = (!stormTheme && qTier === 1) ? 4 : (qTier === 0 ? 2 : 3);
          if (fdt > streakLim) {
            qSlowStreak++;
            if (qSlowStreak >= streakNeed) { applyQualityTier(qTier + 1); qSlowStreak = 0; }
          } else {
            qSlowStreak = 0;
          }
        }
      }
      qLastNow = now;
      var wall = stormTheme ? stormWall(rawWall) : rawWall;
      var t = stormTheme ? wall - PRELUDE_MS : wall;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, g.vw, g.vh);
      if (stormTheme && t < 0) {
        // Start fully on the sunny sky so the dark page does not flash through.
        drawPrelude(wall, 1);
        return false;
      }

      // Panel reveal progress (used to keep the revealed chat clear of the veil).
      var revealBottom = f.t;
      var sp = 0;
      if (t >= SCAN_START) {
        sp = smoother(clamp01((t - SCAN_START) / SCAN_MS));
        revealBottom = f.t + panelH * sp;
      }
      drawVeil(t, revealBottom);
      if (!stormTheme) {
        if (revealBottom >= f.b + 26 && darkVeilCanvas) {
          releaseLayer(darkVeilCanvas); darkVeilCanvas = null;
        }
      }
      if (!stormTheme && t >= 550 && t < 950) {
        if (!darkVeilCutCanvas) {
          darkVeilCutCanvas = buildDarkVeil(true);
        } else if (!darkHexCells && qTier === 0) {
          ensureDarkHexGeom();
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Charge-up at Albie and launch conduit to the bottom-right ignition point (0..300ms).
      if (t < 380) {
        var chargeP = clamp01(t / 140);
        var chargeFade = 1 - smoother(clamp01((t - 140) / 180));
        if (chargeFade > 0.01) {
          stamp(ctx, SPR.cyan, g.iconCx, g.iconCy, lerp(70, 46, easeOut(chargeP)), chargeFade * 0.8);
          stamp(ctx, SPR.white, g.iconCx, g.iconCy, lerp(30, 20, chargeP), chargeFade * 0.7);
          ctx.save();
          ctx.globalAlpha = chargeFade * 0.9;
          ctx.strokeStyle = "#9CFBFF";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(g.iconCx, g.iconCy, lerp(48, 36, easeOut(chargeP)), t * 0.01, t * 0.01 + Math.PI * 1.5); ctx.stroke();
          ctx.strokeStyle = "#FF6BD6";
          ctx.beginPath(); ctx.arc(g.iconCx, g.iconCy, lerp(56, 41, easeOut(chargeP)), -t * 0.012, -t * 0.012 + Math.PI * 1.1); ctx.stroke();
          ctx.restore();
        }
        var lP = easeOut(clamp01((t - 30) / 90));
        var lFade = 1 - smoother(clamp01((t - 170) / 200));
        if (lP > 0 && lFade > 0.01) {
          var sy0 = g.iconCy - 18;
          var lx = lerp(g.iconCx, startPt.x, lP);
          var ly = lerp(sy0, startPt.y, lP);
          ctx.save();
          ctx.lineCap = "round";
          ctx.strokeStyle = "rgba(255,70,210," + (0.55 * lFade).toFixed(3) + ")";
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(g.iconCx, sy0); ctx.lineTo(lx, ly); ctx.stroke();
          ctx.strokeStyle = "rgba(120,240,255," + (0.9 * lFade).toFixed(3) + ")";
          ctx.lineWidth = 3.4;
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255," + lFade.toFixed(3) + ")";
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
          stamp(ctx, SPR.white, lx, ly, 14, lFade);
        }
        if (t >= 100 && t < 360) {
          var ign = clamp01((t - 100) / 260);
          var ia = 1 - smoother(ign);
          stamp(ctx, SPR.cyan, startPt.x, startPt.y, lerp(14, 40, easeOut(ign)), ia * 0.9);
          ctx.save();
          ctx.translate(startPt.x, startPt.y);
          ctx.rotate(ign * 0.8);
          ctx.globalAlpha = ia;
          var sl = lerp(16, 52, easeOut(ign));
          ctx.drawImage(SPR.star, -sl, -sl, sl * 2, sl * 2);
          ctx.restore();
        }
      }

      // 2. Holographic scan sweep reveals the dark panel top-to-bottom.
      var scanY = f.t;
      if (t >= SCAN_START) {
        scanY = revealBottom;
        if (sp >= 1) {
          if (!scanDone) {
            panel.style.removeProperty("clip-path");
            panel.style.removeProperty("-webkit-clip-path");
            scanDone = true;
          }
        } else {
          var remain = panelH * (1 - sp);
          setClip(panel, "inset(0px 0px " + remain.toFixed(2) + "px 0px round " + radPx + ")");
        }
        ctx.globalCompositeOperation = "source-over";
        // The hologram sits over the dark panel, so additive light reads well.
        ctx.globalCompositeOperation = "lighter";
        drawHexHolo(t, scanDone ? f.b + 50 : scanY);
      }

      // 3. Dual laser beams with orbiting planets, then the thin glowing frame.
      var beamT = clamp01((t - BEAM_START) / BEAM_MS);
      var bp = smoother(beamT);
      var morph = beamInset > 0 ? smoother(clamp01((t - MORPH_START) / MORPH_MS)) : 1;
      if (beamInset > 0) {
        morphPath(pathA, pathA0, pathA1, morph);
        morphPath(pathB, pathB0, pathB1, morph);
      }
      var settle = smoother(clamp01((t - FRAME_FADE_START) / FRAME_FADE_MS));
      var trailAlpha = 1 - settle;
      // Frame glow pulse right after the collision.
      var frameGlow = t >= MEET ? Math.sin(clamp01((t - MEET) / 380) * Math.PI) : 0;
      if (beamT > 0 && trailAlpha > 0.005) {
        drawBeamWithPlanets(pathA, bp, beamT, trailAlpha, t, 0, frameGlow);
        drawBeamWithPlanets(pathB, bp, beamT, trailAlpha, t, Math.PI * 0.5, frameGlow);
      }
      if (frameGlow > 0.01 && trailAlpha > 0.005) {
        ctx.save();
        ctx.globalAlpha = frameGlow * 0.8 * trailAlpha;
        var fg = ctx.createLinearGradient(f.l, f.t, f.r, f.b);
        for (var fgi = 0; fgi <= 6; fgi++) fg.addColorStop(fgi / 6, RAIN[rainIdx(fgi * 60 + t * 0.2)]);
        ctx.strokeStyle = fg;
        ctx.lineWidth = 3.5;
        var fi = beamInset * (1 - morph);
        roundedRectPath(ctx, f.l + fi, f.t + fi, panelW - 2 * fi, panelH - 2 * fi, Math.max(4, rad - fi * 0.5));
        ctx.stroke();
        ctx.restore();
      }

      // 4. Corner flares where each beam rounds its corner.
      var corners = [pathA, pathB];
      for (var ci2 = 0; ci2 < 2; ci2++) {
        var cp = corners[ci2];
        var cA = clamp01((bp - cp.cornerP) / 0.22);
        if (bp >= cp.cornerP && cA < 1 && beamT < 1.0) {
          var ca = (1 - smoother(cA)) * 0.95;
          var cpt = cp.pts[Math.round(cp.cornerP * (cp.pts.length - 1))];
          stamp(ctx, SPR.rain[rainIdx(t * 0.3 + ci2 * 180)], cpt.x, cpt.y, lerp(12, 36, easeOut(cA)), ca);
          ctx.save();
          ctx.translate(cpt.x, cpt.y);
          ctx.rotate(0.3 + cA * 0.6 + ci2);
          ctx.globalAlpha = ca;
          var cl = lerp(18, 58, easeOut(cA));
          ctx.drawImage(SPR.star, -cl, -cl, cl * 2, cl * 2);
          ctx.restore();
        }
      }

      // 5. Plasma scanline during the holographic fill.
      if (t >= SCAN_START && !scanDone) {
        var sop = Math.min(1, Math.sin(clamp01((t - SCAN_START) / SCAN_MS) * Math.PI) * 1.45);
        ctx.save();
        ctx.lineCap = "round";
        var slg = ctx.createLinearGradient(f.l, 0, f.r, 0);
        for (var sli = 0; sli <= 6; sli++) slg.addColorStop(sli / 6, RAIN[rainIdx(sli * 60 - t * 0.25)]);
        ctx.strokeStyle = slg;
        ctx.globalAlpha = 0.45 * sop;
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(f.l + 5, scanY); ctx.lineTo(f.r - 5, scanY); ctx.stroke();
        ctx.globalAlpha = sop;
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.globalAlpha = 0.6 * sop;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
        var sStep = qTier >= 2 ? 44 : 26;
        for (var sx = f.l + 10; sx < f.r - 5; sx += sStep) stamp(ctx, SPR.rain[rainIdx((sx - f.l) * 1.1 - t * 0.25)], sx, scanY, 18, sop * 0.7);
        ctx.restore();
      }

      // 6. Sparks.
      drawSparks(trailSparks, t, true);
      drawSparks(burstSparks, t, false);

      // 7. Collision at the top-left corner: shockwaves, starburst and inward energy.
      if (t >= MEET - 20 && t < MEET + 620) {
        var colP = clamp01((t - MEET) / 620);
        var flash = colP < 0.12 ? colP / 0.12 : 1 - smoother((colP - 0.12) / 0.88);
        var mx = meetPt.x, my = meetPt.y;
        // Rainbow bloom: spectral glow lobes fanned inward from the meeting corner.
        for (var lb = 0; lb < 6; lb++) {
          var la = (lb + 0.5) / 6 * Math.PI * 0.5;
          var ld = lerp(10, 90, easeOut(colP));
          stamp(ctx, SPR.rain[rainIdx(lb * 60 + colP * 240)], mx + Math.cos(la) * ld, my + Math.sin(la) * ld, lerp(26, 70, easeOut(colP)), flash * 0.75);
        }
        stamp(ctx, SPR.rain[rainIdx(colP * 360)], mx, my, lerp(24, 80, easeOut(colP)), flash * 0.8);
        stamp(ctx, SPR.white, mx, my, lerp(8, 22, easeOut(colP)), flash * 0.6);
        if (stormTheme) {
          // Shockwave rings expanding inward across the panel.
          ctx.save();
          roundedRectPath(ctx, f.l - 40, f.t - 40, panelW + 80, panelH + 80, rad);
          ctx.clip();
          for (var w = 0; w < 3; w++) {
            var wp = clamp01((colP - w * 0.1) / 0.8);
            if (wp <= 0 || wp >= 1) continue;
            var wr = lerp(8, Math.min(panelW, panelH) * 0.95, easeOut(wp));
            var wa = (1 - wp) * (w === 1 ? 0.7 : 0.95);
            // Each shockwave is a rainbow arc: spectral segments sweep along the quarter circle.
            var SEG = 18;
            for (var sg3 = 0; sg3 < SEG; sg3++) {
              var a0 = (sg3 / SEG) * Math.PI * 0.5, a1 = ((sg3 + 1.08) / SEG) * Math.PI * 0.5;
              var wHue = rainIdx(sg3 * (360 / SEG) + w * 40 - colP * 300);
              ctx.globalAlpha = wa * 0.4;
              ctx.strokeStyle = RAIN[wHue];
              ctx.lineWidth = 14 * (1 - wp) + 3;
              ctx.beginPath(); ctx.arc(mx, my, wr, a0, a1); ctx.stroke();
              ctx.globalAlpha = wa;
              ctx.strokeStyle = RAIN_SOFT[wHue];
              ctx.lineWidth = 3.2 * (1 - wp) + 1.2;
              ctx.beginPath(); ctx.arc(mx, my, wr, a0, a1); ctx.stroke();
            }
          }
          ctx.restore();
        } else {
          // Shockwave rings expanding inward across the panel.
          ctx.save();
          for (var w = 0; w < 3; w++) {
            var wp = clamp01((colP - w * 0.1) / 0.8);
            if (wp <= 0 || wp >= 1) continue;
            var wr = lerp(8, Math.min(panelW, panelH) * 0.95, easeOut(wp));
            var wa = (1 - wp) * (w === 1 ? 0.7 : 0.95);
            var SEG = qTier >= 2 ? 12 : 18;
            if (qTier < 2) {
              ctx.globalAlpha = wa * 0.4;
              ctx.lineWidth = 14 * (1 - wp) + 3;
              for (var sg3 = 0; sg3 < SEG; sg3++) {
                var a0 = (sg3 / SEG) * Math.PI * 0.5, a1 = ((sg3 + 1.08) / SEG) * Math.PI * 0.5;
                ctx.strokeStyle = RAIN[rainIdx(sg3 * (360 / SEG) + w * 40 - colP * 300)];
                ctx.beginPath(); ctx.arc(mx, my, wr, a0, a1); ctx.stroke();
              }
            }
            ctx.globalAlpha = wa;
            ctx.lineWidth = 3.2 * (1 - wp) + 1.2;
            for (var sg4 = 0; sg4 < SEG; sg4++) {
              var a0b = (sg4 / SEG) * Math.PI * 0.5, a1b = ((sg4 + 1.08) / SEG) * Math.PI * 0.5;
              ctx.strokeStyle = RAIN_SOFT[rainIdx(sg4 * (360 / SEG) + w * 40 - colP * 300)];
              ctx.beginPath(); ctx.arc(mx, my, wr, a0b, a1b); ctx.stroke();
            }
          }
          ctx.restore();
        }
        // Starburst.
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(colP * 0.5);
        ctx.globalAlpha = flash * 0.4;
        var rl = lerp(40, 150, easeOut(colP));
        ctx.drawImage(SPR.star, -rl, -rl, rl * 2, rl * 2);
        ctx.restore();
        // Rainbow rays bursting inward from the collision.
        ctx.save();
        ctx.lineCap = "round";
        for (var ry = 0; ry < 14; ry++) {
          var ra = (ry + 0.5) / 14 * Math.PI * 0.5 + colP * 0.15;
          var r0 = lerp(6, 40, easeOut(colP)), r1 = r0 + lerp(30, 150, easeOut(colP)) * (ry % 2 ? 0.7 : 1);
          var rHue = rainIdx(ry * (360 / 14) + colP * 200);
          ctx.strokeStyle = RAIN[rHue];
          ctx.globalAlpha = flash * 0.55;
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(mx + Math.cos(ra) * r0, my + Math.sin(ra) * r0); ctx.lineTo(mx + Math.cos(ra) * r1, my + Math.sin(ra) * r1); ctx.stroke();
          ctx.strokeStyle = RAIN_SOFT[rHue];
          ctx.globalAlpha = flash * 0.95;
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(mx + Math.cos(ra) * r0, my + Math.sin(ra) * r0); ctx.lineTo(mx + Math.cos(ra) * r1, my + Math.sin(ra) * r1); ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      // 9. v4: calm thinking Albie, thought bubbles drifting out of his head, perimeter resonance.
      drawThinkingAlbie(t);
      drawThoughtDots(t);
      drawFireworksForTheme(t, 1);
      if (t >= INTRO_END) {
        if (!stormTheme && releaseDarkLayers) {
          releaseDarkLayers(); releaseDarkLayers = null;
        }
        fxShowDone = true;
        if (motion === "opening") settleIntro();
      }
      return t >= INTRO_END;
    });

    // 8. Contents materialise one by one with a subtle sci-fi flicker/slide. Chips pop individually.
    // Header and banner pop in as the hologram settles; every other item appears from the
    // firework burst of the blast that lands on it.
    // v4 thought-bubble reveal. Pieces float out of Albie's head one after another.
    // Previous schedule kept for reference: [foot, 4460]
    var thoughtNodes = [head, banner];
    for (var c = 0; c < chipNodes.length; c++) thoughtNodes.push(chipNodes[c]);
    thoughtNodes.push(searchForm, scroller, foot);
    var THOUGHT_FIRST = 1880, THOUGHT_STEP = 175, THOUGHT_DUR = 760;
    var headOrigin = thoughtHeadPoint();
    thoughtFlights = [];
    for (var ti = 0; ti < thoughtNodes.length; ti++) {
      var node = thoughtNodes[ti];
      var startAt = THOUGHT_FIRST + ti * THOUGHT_STEP;
      var rect = node.getBoundingClientRect();
      var cx = rect.width ? rect.left + rect.width / 2 : headOrigin.x;
      var cy = rect.height ? rect.top + rect.height / 2 : headOrigin.y;
      var dx = headOrigin.x - cx, dy = headOrigin.y - cy;
      thoughtFlights.push({ x0: headOrigin.x, y0: headOrigin.y, x1: cx, y1: cy, t0: startAt, dur: THOUGHT_DUR, hue: ti * 38 });
      play(node, [
        { opacity: 0, transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.22)", offset: 0 },
        { opacity: 0.92, transform: "translate(" + (dx * 0.58).toFixed(1) + "px," + (dy * 0.58 - 8).toFixed(1) + "px) scale(.58)", offset: 0.30 },
        { opacity: 1, transform: "translate(" + (dx * 0.14).toFixed(1) + "px," + (dy * 0.14).toFixed(1) + "px) scale(.97)", offset: 0.74 },
        { opacity: 1, transform: "none", offset: 1 }
      ], { duration: THOUGHT_DUR, delay: stormTheme ? stormReal(startAt + PRELUDE_MS) : startAt, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
    }
    // Soft perimeter resonance while the thoughts settle, not tied to any impact.
    ripples.push({ t0: 2060, hue: 20 }, { t0: 2860, hue: 140 }, { t0: 3660, hue: 250 });
  }
  // Continues drawing the lingering embers and perimeter ripples after the chat is usable.
  // The canvas is pointer-events: none, so taps and typing are never blocked.
  function startFxLinger() {
    stopFxLingerKeep();
    var L = fxLinger;
    if (!L) { hideFxCanvas(); return; }
    var lctx = fxCanvas.getContext("2d");
    function frame(now) {
      var t = L.base + (now - L.start) * (stormTheme ? stormSpeedAt(STORM_SHOW_REAL_END) : 1);
      if (motion !== "open" || t >= L.end) {
        fxLingerFrame = 0;
        hideFxCanvas();
        return;
      }
      lctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      lctx.globalCompositeOperation = "source-over";
      lctx.globalAlpha = 1;
      lctx.clearRect(0, 0, L.vw, L.vh);
      L.draw(t, 1 - smoother(clamp01((t - (L.end - 500)) / 500)));
      fxLingerFrame = window.requestAnimationFrame(frame);
    }
    fxLingerFrame = window.requestAnimationFrame(frame);
  }
  function stopFxLingerKeep() {
    if (fxLingerFrame) { window.cancelAnimationFrame(fxLingerFrame); fxLingerFrame = 0; }
  }


  // Settled storm behind the open chat (storm theme). CSS animations drift the cloud
  // layers slowly and give an occasional soft distant colour flash. They are paused
  // whenever the panel or the tab is hidden, and never run with reduced motion.
  // DALI Two reveals the page again shortly after the chat settles.
  var stormBackdropTimer = null;
  var stormBackdropGone = false;
  var stormFlashFrame = 0;
  var stormFlashTick = null;
  var stormFlashColours = ["255,120,220", "120,200,255", "180,140,255", "120,255,210", "255,190,110"];
  var stormFlashIndex = 0;
  function stormLiveWanted() {
    return false; // v5: settled chat shows the host page, with no settled storm animation.
  }
  function syncStormLive() {
    if (!stormTheme) return;
    var on = stormTheme && !stormBackdropGone && (motion === "open" || motion === "opening") && !reducedMotion();
    stormLive.classList.toggle("albie2-storm-live-on", on);
    stormLive.classList.toggle("albie2-storm-live-paused", !stormLiveWanted());
    if (stormFlashTick) stormFlashTick();
  }
  if (stormTheme) {
    document.addEventListener("visibilitychange", syncStormLive);
    window.addEventListener("pagehide", function () { stormLive.classList.add("albie2-storm-live-paused"); });
    window.addEventListener("pageshow", syncStormLive);
    // The settled distant flash is scheduled here, not by CSS, so every flash asks
    // allowStormFlash first and is skipped when the shared limiter refuses it.
    var flashLayer = stormLive.querySelector(".albie2-storm-flash");
    flashLayer.style.animation = "none";
    var flashCycleStart = 0;
    var flashPeaks = [{ at: 0.70 * 6500, peak: 0.55 }, { at: 0.80 * 6500, peak: 0.42 }];
    var flashAllowed = [false, false];
    function settledFlashFrame(now) {
      stormFlashFrame = 0;
      if (!stormTheme) return;
      if (stormBackdropGone || reducedMotion() || motion !== "opening") {
        flashLayer.style.opacity = "0";
        flashCycleStart = 0;
        return;
      }
      if (!stormLiveWanted()) {
        flashLayer.style.opacity = "0";
        flashCycleStart = 0;
      } else {
        if (!flashCycleStart) flashCycleStart = now;
        var ct = (now - flashCycleStart) % 6500;
        if (ct < 200) flashAllowed = [false, false];
        var op = 0;
        for (var fp = 0; fp < flashPeaks.length; fp++) {
          var pk = flashPeaks[fp];
          var d = ct - pk.at;
          if (d >= -520 && d <= 650) {
            if (d >= -520 && !flashAllowed[fp] && !flashPeaks[fp].asked) {
              flashPeaks[fp].asked = true;
              flashAllowed[fp] = allowStormFlash();
              if (flashAllowed[fp]) {
                stormFlashIndex = (stormFlashIndex + 1) % stormFlashColours.length;
                stormLive.style.setProperty("--albie2-flash", stormFlashColours[stormFlashIndex]);
                flashLayer.style.left = (8 + ((stormFlashIndex * 37) % 60)) + "%";
              }
            }
            if (flashAllowed[fp]) {
              var env = d < 0 ? smoother(1 + d / 520) : 1 - smoother(d / 650);
              op = Math.max(op, pk.peak * env);
            }
          } else if (d > 650) {
            flashPeaks[fp].asked = false;
          }
        }
        flashLayer.style.opacity = op.toFixed(3);
      }
      stormFlashFrame = window.requestAnimationFrame(settledFlashFrame);
    }
    stormFlashTick = function () {
      if (!stormFlashFrame && stormTheme && !stormBackdropGone && !reducedMotion() && motion === "opening") {
        stormFlashFrame = window.requestAnimationFrame(settledFlashFrame);
      }
    };
  }

  // Compositor-only (transform + opacity) storm and sunny sky layers inside stormLive.
  // Sizing is applied once on open so per-frame updates never mutate background-position
  // or trigger full-viewport paint/raster tasks, and the settled drift continues seamlessly.
  var stormMatchT = 0;
  var stormMatchFrame = 0;
  var stormMatchLast = 0;
  var stormMatchActive = false;
  var stormLayerState = null;
  function stormPortrait() {
    var W = window.innerWidth, H = window.innerHeight;
    return !(W / H > 1.05);
  }
  function sizeLayerOnce(el, img, W, H, mult) {
    if (!el) return null;
    if (!img || !img.naturalWidth) return { el: el, sw: W, sh: H, W: W, H: H, sized: false, op: "" };
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale = Math.max(W / iw, H / ih) * mult;
    var sw = iw * scale, sh = ih * scale;
    el.style.inset = "auto";
    el.style.left = "0px";
    el.style.top = "0px";
    el.style.width = sw.toFixed(2) + "px";
    el.style.height = sh.toFixed(2) + "px";
    el.style.backgroundSize = "100% 100%";
    el.style.backgroundPosition = "0 0";
    return { el: el, sw: sw, sh: sh, W: W, H: H, sized: true, op: "" };
  }
  function initStormLayers(W, H) {
    if (!stormTheme || !stormLive || reducedMotion()) return;
    var sunnyEl = stormLive.querySelector(".albie2-storm-sunny");
    var baseEl = stormLive.querySelector(".albie2-storm-base");
    var driftEl = stormLive.querySelector(".albie2-storm-drift");
    if (sunnyEl) sunnyEl.style.display = "";
    var portrait = !(W / H > 1.05);
    if (portrait) {
      stormLayerState = {
        portrait: true, W: W, H: H,
        sunny: sizeLayerOnce(sunnyEl, sunnySky, W, H, 1.04),
        base: sizeLayerOnce(baseEl, stormSky, W, H, 1.16),
        drift: sizeLayerOnce(driftEl, stormClouds, W, H, 1.40)
      };
    } else {
      stormLayerState = {
        portrait: false, W: W, H: H,
        sunny: sunnyEl ? { el: sunnyEl, sized: false, op: "" } : null,
        base: baseEl ? { el: baseEl, sized: false, op: "" } : null,
        drift: driftEl ? { el: driftEl, sized: false, op: "" } : null
      };
    }
    stormMatchActive = true;
  }
  function setLayerOp(st, val) {
    if (!st || !st.el) return;
    var s2 = val <= 0.002 ? "0" : (val >= 0.998 ? "1" : val.toFixed(3));
    if (st.op !== s2) { st.op = s2; st.el.style.opacity = s2; }
  }
  function placeStormTransform(st, t, which) {
    if (!st || !st.el || !st.sized) return;
    var mx = which ? -Math.sin(t * 0.00075 + 0.6) : Math.sin(t * 0.0005);
    var my = which ? -0.35 - 0.35 * Math.cos(t * 0.0007) : 0.15 * Math.sin(t * 0.0006);
    var left = (st.W - st.sw) / 2 + mx * (st.sw - st.W) * 0.46;
    var top = (st.H - st.sh) / 2 + my * (st.sh - st.H) * 0.46;
    st.el.style.setProperty("transform", "translate3d(" + left.toFixed(1) + "px," + top.toFixed(1) + "px,0)", "important");
  }
  function syncStormMatch(t, sunnyDx, baseOp, cloudOp, sunnyOp, roll) {
    if (!stormTheme || !stormLive || reducedMotion()) return;
    if (!stormLayerState) initStormLayers(window.innerWidth, window.innerHeight);
    var S = stormLayerState;
    if (!S) return;
    if (S.portrait) {
      if (S.sunny && !S.sunny.sized && sunnySky && sunnySky.naturalWidth) S.sunny = sizeLayerOnce(S.sunny.el, sunnySky, S.W, S.H, 1.04);
      if (S.base && !S.base.sized && stormSky && stormSky.naturalWidth) S.base = sizeLayerOnce(S.base.el, stormSky, S.W, S.H, 1.16);
      if (S.drift && !S.drift.sized && stormClouds && stormClouds.naturalWidth) S.drift = sizeLayerOnce(S.drift.el, stormClouds, S.W, S.H, 1.40);
    }
    stormMatchT = t;
    // Stagger the sunny-to-storm darkening from the top of the sky downward, so the
    // whole screen never darkens in one step.
    if (S.base && S.base.el) {
      var stag = roll === undefined ? 1 : roll;
      var maskVal = "";
      if (stag < 0.998) {
        var edge = (stag * 140 - 20).toFixed(1);
        var edge2 = (stag * 140 + 20).toFixed(1);
        maskVal = "linear-gradient(to bottom,#000 0%,#000 " + edge + "%,rgba(0,0,0,0) " + edge2 + "%)";
      }
      if (S.mask !== maskVal) {
        S.mask = maskVal;
        [S.base, S.drift].forEach(function (L) {
          if (!L || !L.el) return;
          if (maskVal) {
            L.el.style.webkitMaskImage = maskVal;
            L.el.style.maskImage = maskVal;
          } else {
            L.el.style.webkitMaskImage = "";
            L.el.style.maskImage = "";
          }
        });
      }
    }
    stormMatchActive = true;
    if (S.sunny && sunnyOp !== undefined) {
      setLayerOp(S.sunny, sunnyOp);
      if (S.sunny.sized && sunnyOp > 0.002) {
        var sl = (S.W - S.sunny.sw) / 2 + (sunnyDx || 0);
        var st = (S.H - S.sunny.sh) / 2;
        S.sunny.el.style.setProperty("transform", "translate3d(" + sl.toFixed(1) + "px," + st.toFixed(1) + "px,0)", "important");
      }
    }
    if (S.base) {
      if (baseOp !== undefined) setLayerOp(S.base, baseOp);
      if (S.portrait) placeStormTransform(S.base, t, 0);
    }
    if (S.drift) {
      if (cloudOp !== undefined) setLayerOp(S.drift, cloudOp);
      if (S.portrait) placeStormTransform(S.drift, t, 1);
    }
  }
  function stopStormMatchLoop() {
    if (stormMatchFrame) { window.cancelAnimationFrame(stormMatchFrame); stormMatchFrame = 0; }
  }
  function startStormMatchLoop() {
    stopStormMatchLoop();
    if (stormTheme && stormBackdropGone) return;
    if (!stormMatchActive || reducedMotion() || !stormPortrait()) return;
    if (stormLayerState && stormLayerState.sunny && stormLayerState.sunny.el) {
      setLayerOp(stormLayerState.sunny, 0);
      stormLayerState.sunny.el.style.display = "none";
    }
    stormMatchLast = performance.now();
    function frame(now) {
      if ((motion !== "open" && motion !== "opening") || !stormMatchActive) { stormMatchFrame = 0; return; }
      if (!document.hidden) {
        var dt = now - stormMatchLast;
        stormMatchT += dt * stormSpeedAt(STORM_SHOW_REAL_END);
        syncStormMatch(stormMatchT);
      }
      stormMatchLast = now;
      stormMatchFrame = window.requestAnimationFrame(frame);
    }
    stormMatchFrame = window.requestAnimationFrame(frame);
  }
  function clearStormMatch() {
    stopStormMatchLoop();
    stormMatchActive = false;
    stormLayerState = null;
    if (!stormLive) return;
    [".albie2-storm-sunny", ".albie2-storm-base", ".albie2-storm-drift"].forEach(function (sel) {
      var layer = stormLive.querySelector(sel);
      if (!layer) return;
      layer.style.removeProperty("transform");
      layer.style.inset = "";
      layer.style.left = "";
      layer.style.top = "";
      layer.style.width = "";
      layer.style.height = "";
      layer.style.backgroundSize = "";
      layer.style.backgroundPosition = "";
      layer.style.opacity = "";
      layer.style.display = "";
    });
  }

  function cancelStormBackdropTimer() {
    if (!stormTheme) return;
    clearTimeout(stormBackdropTimer);
    stormBackdropTimer = null;
  }
  function endStormBackdrop() {
    if (!stormTheme) return;
    cancelStormBackdropTimer();
    stormBackdropGone = true;
    stormLive.classList.remove("albie2-storm-live-on", "albie2-storm-fading");
    root.classList.add("albie2-storm-clear");
    clearStormMatch();
    if (stormFlashFrame) { window.cancelAnimationFrame(stormFlashFrame); stormFlashFrame = 0; }
    stormLive.querySelector(".albie2-storm-flash").style.opacity = "0";
    syncStormLive();
    if (motion === "open") hideFxCanvas();
  }
  function resetStormBackdrop() {
    if (!stormTheme) return;
    cancelStormBackdropTimer();
    stormBackdropGone = false;
    stormLive.classList.remove("albie2-storm-fading");
    root.classList.remove("albie2-storm-clear");
  }
  var BACKDROP_FADE_MS = 700;
  function scheduleStormBackdrop() {
    if (!stormTheme) return;
    cancelStormBackdropTimer();
    if (reducedMotion() || typeof panel.animate !== "function") { endStormBackdrop(); return; }
    stopStormMatchLoop();
    if (stormFlashFrame) { window.cancelAnimationFrame(stormFlashFrame); stormFlashFrame = 0; }
    stormLive.querySelector(".albie2-storm-flash").style.opacity = "0";
    stormLive.classList.add("albie2-storm-fading");
    root.classList.add("albie2-storm-clear");
    stormBackdropTimer = setTimeout(endStormBackdrop, BACKDROP_FADE_MS + 50);
  }

  // One static snapshot dissolves over the compositor. No animation-frame loop remains.
  var backdropFadeCanvas = null;
  var backdropFadeTimer = null;
  function clearBackdropFade() {
    clearTimeout(backdropFadeTimer);
    backdropFadeTimer = null;
    if (backdropFadeCanvas) {
      if (backdropFadeCanvas.parentNode) backdropFadeCanvas.parentNode.removeChild(backdropFadeCanvas);
      backdropFadeCanvas.width = 0;
      backdropFadeCanvas.height = 0;
      backdropFadeCanvas = null;
    }
  }
  function saveBackdropFade() {
    clearBackdropFade();
    if (!fxCanvas.classList.contains("albie2-fx-on") || !fxCanvas.width || !fxCanvas.height) return;
    try {
      var c = el("canvas", "albie2-backdrop-fade");
      c.setAttribute("aria-hidden", "true");
      c.width = fxCanvas.width;
      c.height = fxCanvas.height;
      var cctx = c.getContext("2d");
      if (!cctx) return;
      cctx.drawImage(fxCanvas, 0, 0);
      root.insertBefore(c, panel);
      backdropFadeCanvas = c;
      c.classList.add("albie2-backdrop-fade-on");
      backdropFadeTimer = setTimeout(clearBackdropFade, BACKDROP_FADE_MS + 50);
    } catch (e) {
      clearBackdropFade();
    }
  }
  function clearAllBackdrops() {
    clearBackdropFade();
    if (stormTheme) endStormBackdrop();
    hideFxCanvas();
  }

  if (stormTheme && window.matchMedia) {
    var stormReduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var onStormReduce = function () {
      if (reducedMotion() && isOpen()) { clearBackdropFade(); endStormBackdrop(); }
    };
    if (stormReduceQuery.addEventListener) stormReduceQuery.addEventListener("change", onStormReduce);
    else if (stormReduceQuery.addListener) stormReduceQuery.addListener(onStormReduce);
  }

  if (!stormTheme && window.matchMedia) {
    var darkReduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var onDarkReduce = function () {
      if (reducedMotion() && isOpen()) clearAllBackdrops();
    };
    if (darkReduceQuery.addEventListener) darkReduceQuery.addEventListener("change", onDarkReduce);
    else if (darkReduceQuery.addListener) darkReduceQuery.addListener(onDarkReduce);
  }

  function showSkipButton() {
    skipBtn.hidden = false;
  }
  function showIntroControls() {
    skipBtn.hidden = false;
    closeIntroBtn.hidden = false;
  }
  function hideIntroClose() {
    closeIntroBtn.hidden = true;
  }
  function hideSkipButton() {
    hideIntroClose();
    var hadFocus = document.activeElement === skipBtn || document.activeElement === closeIntroBtn;
    skipBtn.hidden = true;
    if (hadFocus && isOpen()) {
      try { panel.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  function skipIntroByChoice() {
    if (motion !== "opening") return;
    rememberIntroSkip(true);
    settleIntro(true);
    syncReplay();
  }
  skipBtn.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    skipIntroByChoice();
  });
  skipBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  function closeDuringIntro() {
    if (motion !== "opening") return;
    // Close straight away, with no close animation, and do not remember this as a skip.
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    motion = "closed";
    hideSkipButton();
    panel.classList.remove("albie2-intro", "albie2-open", "albie2-closing");
    root.classList.remove("albie2-is-open");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    fxShowDone = false;
    fxLinger = null;
    hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
    clearKeyboard();
    clearBackdropFade();
    if (stormTheme) { endStormBackdrop(); }
    avatarBtn.setAttribute("aria-expanded", "false");
    stopAudio();
    pillReturn();
    avatarBtn.focus({ preventScroll: true });
  }
  closeIntroBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  closeIntroBtn.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    closeDuringIntro();
  });
  function replayIntroNow() {
    // Replay the opening while the chat is already open. Clearing the saved skip
    // is the existing Replay Intro intent, so the next fresh opening plays too.
    if (motion !== "open" || !canAnimate()) return;
    clearTimeout(focusTimer);
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    clearBackdropFade();
    if (stormTheme) resetStormBackdrop();
    motion = "opening";
    panel.classList.remove("albie2-closing");
    panel.classList.add("albie2-intro");
    setPartsInert(true);
    motionTimer = setTimeout(settleIntro, stormTheme ? stormReal(PRELUDE_MS + INTRO_MS) + 150 : INTRO_MS + 150);
    try {
      runIntro();
    } catch (e) {
      settleIntro();
    }
    syncStormLive();
    if (motion === "opening") showIntroControls();
  }
  replayBtn.addEventListener("click", function () {
    rememberIntroSkip(false);
    syncReplay();
    replayIntroNow();
  });
  syncReplay();

  function settleIntro() {
    clearTimeout(motionTimer);
    motionTimer = null;
    hideSkipButton();
    if (motion !== "opening") return;
    var fade = arguments[0] !== true && fxShowDone && !reducedMotion() && typeof panel.animate === "function";
    motion = "open";
    stopMotionAnims();
    panel.classList.remove("albie2-intro");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    if (fade) saveBackdropFade(); else clearBackdropFade();
    hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
    if (stormTheme) {
      if (fade) {
        syncStormMatch(stormMatchT, 0, 1, 0.58, 0);
        scheduleStormBackdrop();
      } else {
        endStormBackdrop();
      }
    }
    syncStormLive();
    focusAfterOpen();
  }
  function focusAfterOpen() {
    clearTimeout(focusTimer);
    focusTimer = setTimeout(function () {
      if (!isOpen() || motion !== "open") return;
      if (panel.contains(document.activeElement) && document.activeElement !== panel) return;
      if (coarseQuery && coarseQuery.matches) panel.focus({ preventScroll: true });
      else input.focus({ preventScroll: true });
    }, 60);
  }
  function finishClose() {
    clearTimeout(motionTimer);
    motionTimer = null;
    if (motion !== "closing") return;
    motion = "closed";
    hideSkipButton();
    syncStormLive();
    stopMotionAnims();
    panel.classList.remove("albie2-open", "albie2-closing");
    root.classList.remove("albie2-is-open");
    pillReturn();
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    clearBackdropFade();
    hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
  }
  function runClose() {
    var g = shapeGeometry();
    resetDrawCache();
    hideFxCanvas();
    // 1. The contents rush away towards the icon (exact v3 close).
    var parts = [[head, 0], [body, 25], [foot, 55]];
    for (var i = 0; i < parts.length; i++) {
      var node = parts[i][0];
      var nr = node.getBoundingClientRect();
      var dx = (g.iconCx - (nr.left + nr.width / 2)) * 0.35;
      var dy = (g.iconCy - (nr.top + nr.height / 2)) * 0.35;
      play(node, [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.84)" }
      ], { duration: 190, delay: parts[i][1], easing: "cubic-bezier(.45,0,.7,.4)", fill: "both" });
    }
    // 2. The window and its outline collapse back into the icon as one shape (exact v3 close).
    shellEl.classList.add("albie2-shell-on");
    fillEl.classList.add("albie2-fill-on");
    var SHRINK_START = 40, SHRINK_END = 440;
    runShapeLoop(function (t) {
      var p = 1 - smoother(clamp01((t - SHRINK_START) / (SHRINK_END - SHRINK_START)));
      var s = shapeAt(g, p);
      // Start from the settled border look and brighten into the animated outline.
      var look = 1 - smoother(clamp01(t / 140));
      var out = 1 - smoother(clamp01((t - 400) / 80));
      drawShape(g, s, out, out, look);
      return t >= CLOSE_MS;
    });
  }
  // The launcher pill comes back with a short fade instead of popping in.
  var pillReturnTimer = null;
  function pillReturn() {
    if (reducedMotion()) return;
    root.classList.remove("albie2-pill-return");
    void root.offsetWidth;
    root.classList.add("albie2-pill-return");
    clearTimeout(pillReturnTimer);
    pillReturnTimer = setTimeout(function () { root.classList.remove("albie2-pill-return"); }, 360);
  }
  function openPanel() {
    if (isOpen()) return;
    clearBackdropFade();
    if (stormTheme) resetStormBackdrop();
    clearTimeout(focusTimer);
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    motion = "opening";
    panel.classList.remove("albie2-closing");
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
    if (canAnimate() && introSkipped()) {
      motion = "open";
      if (stormTheme) endStormBackdrop();
      syncStormLive();
      syncReplay();
      focusAfterOpen();
    } else if (canAnimate()) {
      panel.classList.add("albie2-intro");
      setPartsInert(true);
      // Safety net first: the finished state is always reached, even if setup throws or no animation event fires.
      motionTimer = setTimeout(settleIntro, stormTheme ? stormReal(PRELUDE_MS + INTRO_MS) + 150 : INTRO_MS + 150);
      try {
        runIntro();
      } catch (e) {
        settleIntro();
      }
      syncStormLive();
      if (motion === "opening") showIntroControls();
    } else if (typeof panel.animate === "function" && reducedMotion()) {
      motion = "open";
      if (stormTheme) endStormBackdrop();
      play(panel, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
      motionTimer = setTimeout(function () { motionTimer = null; stopMotionAnims(); }, FADE_MS + 100);
      syncStormLive();
      focusAfterOpen();
    } else {
      motion = "open";
      if (stormTheme) endStormBackdrop();
      syncStormLive();
      focusAfterOpen();
    }
  }
  function closePanel(focusBack) {
    if (motion === "closed" || motion === "closing") {
      if (focusBack !== false && motion === "closing") avatarBtn.focus({ preventScroll: true });
      return;
    }
    clearTimeout(focusTimer);
    clearTimeout(motionTimer);
    motionTimer = null;
    stopMotionAnims();
    hideSkipButton();
    panel.classList.remove("albie2-intro");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    clearKeyboard();
    clearBackdropFade();
    if (stormTheme) { endStormBackdrop(); }
    avatarBtn.setAttribute("aria-expanded", "false");
    stopAudio();
    if (focusBack !== false) avatarBtn.focus({ preventScroll: true });
    var shown = panel.classList.contains("albie2-open");
    if (shown && typeof panel.animate === "function") {
      motion = "closing";
      panel.classList.add("albie2-closing");
      if (reducedMotion()) {
        play(panel, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in", fill: "both" });
        motionTimer = setTimeout(finishClose, 240);
      } else {
        setPartsInert(true);
        runClose();
        motionTimer = setTimeout(finishClose, CLOSE_MS + 120);
      }
    } else {
      motion = "closed";
      panel.classList.remove("albie2-open", "albie2-closing");
      root.classList.remove("albie2-is-open");
      setPartsInert(false);
    }
  }
  function launcherPress() {
    if (reducedMotion()) return;
    avatarBtn.classList.remove("albie2-pressed");
    void avatarBtn.offsetWidth;
    avatarBtn.classList.add("albie2-pressed");
    setTimeout(function () { avatarBtn.classList.remove("albie2-pressed"); }, 420);
  }
  // Warm the small side-view sprite before the first opening, without delaying page startup.
  function preloadSideArt() { if (canAnimate()) loadSideArt(); }
  avatarBtn.addEventListener("pointerenter", preloadSideArt, { once: true });
  avatarBtn.addEventListener("focus", preloadSideArt, { once: true });

  avatarBtn.addEventListener("click", function () {
    launcherPress();
    if (isOpen()) closePanel(true);
    else openPanel();
  });

  // Tap during the opening show: jump to the finished chat. The tap must not reach a control
  // that was still hidden, so the click that follows is swallowed.
  function guardNextClick() {
    skipGuard = true;
    clearTimeout(skipGuardTimer);
    skipGuardTimer = setTimeout(function () { skipGuard = false; }, 700);
  }
  panel.addEventListener("pointerdown", function () {
    if (motion === "opening") { settleIntro(true); guardNextClick(); }
  }, true);
  // A tap or click anywhere on the dimmed area or overlay outside the panel skips the opening,
  // on every theme. The Skip Animation and Close Albie buttons handle their own presses.
  var outsideSkip = false;
  document.addEventListener("pointerdown", function (e) {
    if (motion !== "opening" || panel.contains(e.target)) return;
    if (e.target === skipBtn || closeIntroBtn.contains(e.target) || e.target === closeIntroBtn) return;
    outsideSkip = true;
    settleIntro(true);
    guardNextClick();
  }, true);
  document.addEventListener("click", function (e) {
    if (!outsideSkip) return;
    outsideSkip = false;
    if (panel.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener("pointercancel", function () { outsideSkip = false; }, true);
  panel.addEventListener("pointercancel", function () {
    skipGuard = false;
    clearTimeout(skipGuardTimer);
  }, true);
  function isHeadControl(e) {
    var t = e.target;
    return !!(t && t.closest && t.closest(".albie2-head-btn"));
  }
  panel.addEventListener("click", function (e) {
    // Minimise and close always work, even during the opening show.
    if (isHeadControl(e)) { skipGuard = false; clearTimeout(skipGuardTimer); return; }
    if (skipGuard) {
      skipGuard = false;
      clearTimeout(skipGuardTimer);
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (motion === "opening") { settleIntro(true); e.preventDefault(); e.stopPropagation(); }
  }, true);
  panel.addEventListener("keydown", function (e) {
    if (motion === "opening" && (e.key === "Enter" || e.key === " ")) {
      settleIntro(true);
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  pill.addEventListener("click", function () { launcherPress(); openPanel(); });
  closeBtn.addEventListener("click", function () { closePanel(true); });
  minBtn.addEventListener("click", function () { closePanel(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && motion === "opening") {
      e.stopPropagation();
      e.preventDefault();
      skipIntroByChoice();
      return;
    }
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

  // ALBIE_GAMES_LOGIC_START
  // Pure game logic for the Play with Albie science games. No DOM access here, so tests can run it directly.
  var GAMES_C = 299792458; // speed of light in vacuum, m/s (exact, NIST CODATA)
  var GAMES_JOULES_PER_KWH = 3600000;
  var GAMES_PHONE_JOULES = 15 * 3600; // about 15 Wh, a typical phone battery (approximate)
  var GAMES_TNT_JOULES = 4.184e9; // one tonne of TNT (energy equivalent) = 4.184 GJ, NIST SP 811 Appendix B

  function gamesMassEnergy(grams) {
    var kg = Number(grams) / 1000;
    if (!isFinite(kg) || kg < 0) kg = 0;
    var joules = kg * GAMES_C * GAMES_C;
    var kwh = joules / GAMES_JOULES_PER_KWH;
    return {
      grams: kg * 1000,
      joules: joules,
      kwh: kwh,
      phoneCharges: joules / GAMES_PHONE_JOULES,
      tntTonnes: joules / GAMES_TNT_JOULES
    };
  }

  function gamesGamma(beta) {
    var b = Number(beta);
    if (!isFinite(b) || b < 0) b = 0;
    if (b >= 1) b = 0.9999;
    return 1 / Math.sqrt(1 - b * b);
  }

  // Earth time for the trip in years; returns the years the travelling twin ages and the difference.
  function gamesTwinTrip(beta, earthYears) {
    var g = gamesGamma(beta);
    var years = Number(earthYears);
    if (!isFinite(years) || years < 0) years = 0;
    var traveller = years / g;
    return { gamma: g, earthYears: years, travellerYears: traveller, difference: years - traveller };
  }

  // Photoelectric effect: electrons leave only when the light's frequency reaches the threshold.
  // Brightness changes how many electrons leave, never whether they leave.
  function gamesPhotoelectric(freqIndex, thresholdIndex, brightness) {
    var f = Number(freqIndex), t = Number(thresholdIndex);
    var bright = Math.max(0, Math.min(3, Math.round(Number(brightness) || 0)));
    var emitted = f >= t;
    return { emitted: emitted, electrons: emitted ? bright : 0, brightness: bright };
  }

  function gamesShuffle(list, random) {
    var rnd = typeof random === "function" ? random : Math.random;
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function gamesScore(answers, questions) {
    var score = 0;
    for (var i = 0; i < questions.length; i++) if (answers[i] === questions[i].answer) score++;
    return score;
  }

  function gamesScoreMessage(score, total) {
    if (score === total) return "Perfect score! You are a true science explorer.";
    if (score >= Math.ceil(total * 0.75)) return "Brilliant work! You know your science history.";
    if (score >= Math.ceil(total * 0.5)) return "Good effort! Have another go and see if you can beat your score.";
    return "Nice try! Play again and you will spot even more.";
  }

  var GAMES_QUIZ = [
    { q: "In which year did Einstein publish his special theory of relativity?", options: ["1905", "1915", "1921", "1895"], answer: "1905",
      explain: "Einstein published his special theory of relativity in 1905, while he worked at the patent office in Bern.",
      source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/chron-1905.htm" },
    { q: "What does the famous equation E=mc\u00b2 link together?", options: ["Energy and mass", "Speed and time", "Heat and light", "Force and distance"], answer: "Energy and mass",
      explain: "E=mc\u00b2 links energy (E) and mass (m). The c stands for the speed of light, which is a very big number, so a tiny mass holds a huge amount of energy.",
      source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/emc1.htm" },
    { q: "Einstein's Nobel Prize in Physics was awarded especially for explaining which effect?", options: ["The photoelectric effect", "Brownian motion", "The eclipse of 1919", "Magnetism"], answer: "The photoelectric effect",
      explain: "The Nobel Prize in Physics 1921 honoured Einstein especially for his discovery of the law of the photoelectric effect.",
      source: "NobelPrize.org", url: "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/" },
    { q: "In which year did Einstein receive his Nobel Prize?", options: ["1922", "1921", "1905", "1919"], answer: "1922",
      explain: "The prize was the Nobel Prize in Physics 1921, but Einstein received it one year later, in 1922.",
      source: "NobelPrize.org", url: "https://www.nobelprize.org/prizes/physics/1921/summary/" },
    { q: "What did Einstein's 1905 work on Brownian motion help to show?", options: ["That atoms and molecules are real", "That light is always a wave", "That the Earth is round", "That sound travels in space"], answer: "That atoms and molecules are real",
      explain: "Brownian motion is the jiggling of tiny particles in a liquid. Einstein showed it matches what you would expect if invisible molecules kept bumping into them, which helped show that atoms and molecules are real.",
      source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/essay-brownian.htm" },
    { q: "In which year did Einstein present his general theory of relativity?", options: ["1915", "1905", "1922", "1930"], answer: "1915",
      explain: "Einstein presented his general theory of relativity in 1915. It describes gravity as the curving of space and time.",
      source: "The Royal Society", url: "https://royalsociety.org/blog/2024/08/observing-relativity/" },
    { q: "What did expeditions during the eclipse of May 1919 observe?", options: ["Starlight bent by the Sun's gravity", "The Sun turning blue", "A new planet", "The Moon glowing red"], answer: "Starlight bent by the Sun's gravity",
      explain: "In May 1919 two British expeditions photographed stars near the eclipsed Sun. The starlight had been deflected just as Einstein's general theory of relativity predicted.",
      source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/fame1.htm" },
    { q: "In the photoelectric effect, what decides whether light can knock electrons out of a metal?", options: ["The frequency, or colour, of the light", "Only how bright the light is", "The time of day", "The size of the metal"], answer: "The frequency, or colour, of the light",
      explain: "Einstein explained that light comes in packets called photons. A photon must have a high enough frequency to free an electron. Making the light brighter adds more photons, but not more energy to each one.",
      source: "NobelPrize.org", url: "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/" }
  ];
  // ALBIE_GAMES_LOGIC_END

  if (typeof window !== "undefined") {
    window.AlbieGamesLogic = {
      C: GAMES_C, massEnergy: gamesMassEnergy, gamma: gamesGamma, twinTrip: gamesTwinTrip,
      photoelectric: gamesPhotoelectric, shuffle: gamesShuffle, score: gamesScore, quiz: GAMES_QUIZ
    };
  }

  // ALBIE_GAMES_UI_START
  // Play with Albie: opt-in science games hub. Nothing is added unless the widget tag has data-albie-games="on".
  var gamesOn = typeof script !== "undefined" && !!(script && script.getAttribute("data-albie-games") === "on");
  if (gamesOn) setupAlbieGames();

  function setupAlbieGames() {
    root.setAttribute("data-albie-games", "on");
    var gamesTimers = [];
    var gamesFrame = 0;
    var gamesSpeakBtn = null;

    function later(fn, ms) { var t = setTimeout(fn, ms); gamesTimers.push(t); return t; }
    function stopGamesMotion() {
      gamesTimers.forEach(function (t) { clearTimeout(t); });
      gamesTimers = [];
      if (gamesFrame) { cancelAnimationFrame(gamesFrame); gamesFrame = 0; }
    }
    function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
    function button(cls, text, label) {
      var b = el("button", cls, text);
      b.type = "button";
      if (label) b.setAttribute("aria-label", label);
      return b;
    }
    function fmt(n, digits) {
      return Number(n).toLocaleString("en-GB", { maximumFractionDigits: digits == null ? 0 : digits, minimumFractionDigits: 0 });
    }
    function big(n) {
      if (n >= 1e6) {
        var exp = Math.floor(Math.log10(n));
        var mant = n / Math.pow(10, exp);
        return mant.toFixed(2) + " \u00d7 10" + String(exp).replace(/\d/g, function (d) { return "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"[Number(d)]; });
      }
      return fmt(n, 1);
    }

    var FACTS = {
      quiz: { text: "In 1905, while working at the patent office in Bern, Einstein published papers on the photoelectric effect, Brownian motion, special relativity and the link between mass and energy. His Nobel Prize in Physics 1921, received in 1922, honoured him especially for the law of the photoelectric effect.",
        source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/chron-1905.htm" },
      energy: { text: "In 1905 Einstein showed that mass and energy are two sides of the same thing, linked by E=mc\u00b2. Because the speed of light is so large, even a small mass matches a huge amount of energy.",
        source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/emc1.htm" },
      twins: { text: "In 1905 Einstein's special theory of relativity showed that time passes differently for observers moving relative to each other. A twin who travels very fast and comes back would age less than the twin who stayed at home.",
        source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/essay-einsteins-time.htm" },
      photon: { text: "In 1905 Einstein explained the photoelectric effect: light comes in packets, and an electron leaves a metal only when the light is above a certain frequency. This was the work cited for his Nobel Prize in Physics 1921, which he received in 1922.",
        source: "NobelPrize.org", url: "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/" },
      brownian: { text: "In 1905 Einstein explained Brownian motion, the random jiggling of tiny particles in a liquid, as the result of countless bumps from invisible molecules. This helped show that atoms and molecules are real.",
        source: "AIP Center for History of Physics", url: "https://history.aip.org/exhibits/einstein/essay-brownian.htm" }
    };

    var GAMES = [
      { id: "quiz", title: "Relativity Quiz", blurb: "Eight quick questions on Einstein's discoveries", tone: "violet" },
      { id: "energy", title: "E=mc\u00b2 Energy Lab", blurb: "See how much energy hides in everyday things", tone: "orange" },
      { id: "twins", title: "Light-Speed Twins", blurb: "Fly fast and watch time slow down", tone: "cyan" },
      { id: "photon", title: "Photon Catcher", blurb: "Shine light and free some electrons", tone: "pink" },
      { id: "brownian", title: "Brownian Jiggle", blurb: "Watch a pollen grain dance and guess why", tone: "green" }
    ];

    // Entry button among the action chips.
    var playBtn = button("albie2-chip albie2-play", "Play with Albie");
    playBtn.setAttribute("aria-haspopup", "dialog");
    chips.appendChild(playBtn);

    var view = el("div", "albie2-games");
    view.hidden = true;
    view.setAttribute("role", "region");
    view.setAttribute("aria-label", "Play with Albie science games");
    var bar = el("div", "albie2-games-bar");
    var backBtn = button("albie2-games-back", "\u2039 Games", "Back to the games list");
    var exitBtn = button("albie2-games-exit", "Back to Chat");
    var barTitle = el("span", "albie2-games-bar-title", "Play with Albie");
    bar.appendChild(backBtn);
    bar.appendChild(barTitle);
    bar.appendChild(exitBtn);
    var stage = el("div", "albie2-games-stage");
    stage.tabIndex = -1;
    view.appendChild(bar);
    view.appendChild(stage);
    body.appendChild(view);

    function hostSay(text) {
      var row = el("div", "albie2-games-host");
      var img = el("img", "albie2-games-host-img");
      img.src = base + "albie-2-avatar.webp";
      img.alt = "";
      img.width = 44; img.height = 44;
      var bubble = el("div", "albie2-games-say");
      var p = el("p", null, text);
      bubble.appendChild(p);
      var speak = button("albie2-speak albie2-games-speak", "Read aloud");
      speak.setAttribute("aria-pressed", "false");
      speak.addEventListener("click", function () {
        if (speak.getAttribute("aria-pressed") === "true") { stopAudio(); return; }
        gamesSpeakBtn = speak;
        speakAloud(text, speak, true);
      });
      bubble.appendChild(speak);
      row.appendChild(img);
      row.appendChild(bubble);
      return row;
    }

    function factCard(id) {
      var f = FACTS[id];
      var card = el("div", "albie2-games-fact");
      card.appendChild(el("h3", null, "What Einstein Showed"));
      card.appendChild(el("p", null, f.text));
      var src = el("p", "albie2-games-source");
      src.appendChild(document.createTextNode("Source: "));
      var a = el("a", null, f.source);
      a.href = f.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      src.appendChild(a);
      card.appendChild(src);
      return card;
    }

    function endRow(id, replay) {
      var row = el("div", "albie2-games-actions");
      var again = button("albie2-games-btn albie2-games-btn-again", "Play Again");
      again.addEventListener("click", function () { openGame(id); });
      var hub = button("albie2-games-btn albie2-games-btn-hub", "More Games");
      hub.addEventListener("click", showHub);
      row.appendChild(again);
      row.appendChild(hub);
      return row;
    }

    function setBar(title, inGame) {
      barTitle.textContent = title;
      backBtn.hidden = !inGame;
    }

    function showHub() {
      stopGamesMotion();
      stopAudio();
      clear(stage);
      setBar("Play with Albie", false);
      stage.appendChild(hostSay("Welcome to my science games! Pick one, and together we will discover what Einstein showed the world."));
      var grid = el("div", "albie2-games-grid");
      GAMES.forEach(function (g) {
        var card = button("albie2-games-card albie2-games-tone-" + g.tone);
        card.setAttribute("data-game", g.id);
        card.appendChild(el("strong", null, g.title));
        card.appendChild(el("small", null, g.blurb));
        card.addEventListener("click", function () { openGame(g.id); });
        grid.appendChild(card);
      });
      stage.appendChild(grid);
      stage.scrollTop = 0;
      view.scrollTop = 0;
    }

    function openGames() {
      panel.classList.add("albie2-games-open");
      view.hidden = false;
      showHub();
      exitBtn.focus({ preventScroll: true });
    }
    function closeGames() {
      if (view.hidden) return;
      stopGamesMotion();
      stopAudio();
      view.hidden = true;
      panel.classList.remove("albie2-games-open");
      clear(stage);
      playBtn.focus({ preventScroll: true });
    }
    playBtn.addEventListener("click", openGames);
    exitBtn.addEventListener("click", closeGames);
    backBtn.addEventListener("click", showHub);
    closeBtn.addEventListener("click", function () { closeGames(); });
    minBtn.addEventListener("click", function () { closeGames(); });

    function openGame(id) {
      stopGamesMotion();
      stopAudio();
      clear(stage);
      var g = GAMES.filter(function (x) { return x.id === id; })[0];
      setBar(g.title, true);
      stage.setAttribute("data-game", id);
      if (id === "quiz") renderQuiz();
      else if (id === "energy") renderEnergy();
      else if (id === "twins") renderTwins();
      else if (id === "photon") renderPhoton();
      else renderBrownian();
      view.scrollTop = 0;
      backBtn.focus({ preventScroll: true });
    }

    // ---------- 1. Relativity Quiz ----------
    function renderQuiz() {
      var questions = gamesShuffle(GAMES_QUIZ).map(function (q) {
        return { q: q.q, options: gamesShuffle(q.options), answer: q.answer, explain: q.explain, source: q.source, url: q.url };
      });
      var answers = [];
      var idx = 0;
      stage.appendChild(hostSay("Let's see what you know! Choose an answer, and I will explain it after each one."));
      var progress = el("div", "albie2-games-progress");
      var fill = el("i");
      progress.appendChild(fill);
      progress.setAttribute("aria-hidden", "true");
      var count = el("p", "albie2-games-count");
      var qText = el("h3", "albie2-games-question");
      var opts = el("div", "albie2-games-options");
      var feedback = el("div", "albie2-games-feedback");
      feedback.setAttribute("aria-live", "polite");
      var next = button("albie2-games-btn albie2-games-btn-next", "Next Question");
      next.hidden = true;
      stage.appendChild(progress);
      stage.appendChild(count);
      stage.appendChild(qText);
      stage.appendChild(opts);
      stage.appendChild(feedback);
      stage.appendChild(next);

      function show() {
        var q = questions[idx];
        count.textContent = "Question " + (idx + 1) + " of " + questions.length + " \u00b7 Score " + gamesScore(answers, questions.slice(0, answers.length));
        fill.style.transform = "scaleX(" + (idx / questions.length) + ")";
        qText.textContent = q.q;
        clear(opts);
        clear(feedback);
        next.hidden = true;
        q.options.forEach(function (o, i) {
          var b = button("albie2-games-option albie2-games-tone-" + ["violet", "green", "orange", "pink"][i % 4], o);
          b.addEventListener("click", function () { pick(o, b); });
          opts.appendChild(b);
        });
      }
      function pick(choice, btn) {
        var q = questions[idx];
        if (answers.length > idx) return;
        answers.push(choice);
        var right = choice === q.answer;
        Array.prototype.forEach.call(opts.children, function (b) {
          b.disabled = true;
          if (b.textContent === q.answer) b.classList.add("albie2-games-correct");
        });
        if (!right) btn.classList.add("albie2-games-wrong");
        feedback.className = "albie2-games-feedback " + (right ? "is-right" : "is-wrong");
        feedback.appendChild(el("strong", null, right ? "Yes, that's right!" : "Good try! The answer is " + q.answer + "."));
        feedback.appendChild(el("p", null, q.explain));
        count.textContent = "Question " + (idx + 1) + " of " + questions.length + " \u00b7 Score " + gamesScore(answers, questions.slice(0, answers.length));
        next.textContent = idx === questions.length - 1 ? "See My Score" : "Next Question";
        next.hidden = false;
        next.focus({ preventScroll: true });
      }
      next.addEventListener("click", function () {
        idx++;
        if (idx < questions.length) { show(); qText.focus && qText.setAttribute("tabindex", "-1"); qText.focus({ preventScroll: true }); return; }
        var score = gamesScore(answers, questions);
        clear(stage);
        stage.appendChild(hostSay(gamesScoreMessage(score, questions.length)));
        var result = el("div", "albie2-games-score");
        result.setAttribute("data-score", String(score));
        result.appendChild(el("strong", null, score + " / " + questions.length));
        result.appendChild(el("span", null, "Your Score"));
        stage.appendChild(result);
        stage.appendChild(factCard("quiz"));
        stage.appendChild(endRow("quiz"));
        view.scrollTop = 0;
      });
      show();
    }

    // ---------- 2. E=mc2 Energy Lab ----------
    function renderEnergy() {
      var objects = [
        { id: "raisin", name: "A Raisin", grams: 0.5 },
        { id: "clip", name: "A Paperclip", grams: 1 },
        { id: "apple", name: "An Apple", grams: 150 }
      ];
      stage.appendChild(hostSay("Pick something from the bench. I will show you how much energy its mass is worth, using E=mc\u00b2."));
      var bench = el("div", "albie2-games-bench");
      bench.setAttribute("role", "group");
      bench.setAttribute("aria-label", "Choose an object");
      var out = el("div", "albie2-games-readout");
      out.setAttribute("aria-live", "polite");
      var done = el("div");
      stage.appendChild(bench);
      stage.appendChild(out);
      stage.appendChild(done);
      var finished = false;
      objects.forEach(function (o) {
        var b = button("albie2-games-object albie2-games-tone-" + (o.id === "raisin" ? "violet" : o.id === "clip" ? "cyan" : "green"));
        b.setAttribute("data-object", o.id);
        b.setAttribute("aria-pressed", "false");
        b.appendChild(el("strong", null, o.name));
        b.appendChild(el("small", null, "about " + o.grams + " g"));
        b.addEventListener("click", function () {
          Array.prototype.forEach.call(bench.children, function (x) { x.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          showEnergy(o);
        });
        bench.appendChild(b);
      });
      out.appendChild(el("p", "albie2-games-hint", "Tap an object to start the experiment."));

      function stat(label, value, note) {
        var s = el("div", "albie2-games-stat");
        s.appendChild(el("strong", null, value));
        s.appendChild(el("span", null, label));
        if (note) s.appendChild(el("small", null, note));
        return s;
      }
      function showEnergy(o) {
        var e = gamesMassEnergy(o.grams);
        clear(out);
        out.setAttribute("data-joules", e.joules.toExponential(6));
        var eq = el("p", "albie2-games-equation", "E = mc\u00b2");
        out.appendChild(eq);
        out.appendChild(el("p", "albie2-games-lead", o.name + " (about " + o.grams + " g) holds about"));
        var bigE = el("p", "albie2-games-bignum", big(e.joules) + " joules");
        out.appendChild(bigE);
        var grid = el("div", "albie2-games-stats");
        grid.appendChild(stat("kilowatt-hours of energy", big(e.kwh)));
        grid.appendChild(stat("phone charges", big(e.phoneCharges), "approximate"));
        grid.appendChild(stat("tonnes of TNT with the same energy", big(e.tntTonnes), "approximate"));
        out.appendChild(grid);
        out.appendChild(el("p", "albie2-games-note", "Worked out with c = 299,792,458 m/s. Comparisons are approximate: a phone battery is taken as about 15 Wh, and one tonne of TNT releases about 4.184 billion joules. Masses are typical values."));
        if (!finished) {
          finished = true;
          done.appendChild(factCard("energy"));
          done.appendChild(endRow("energy"));
        }
      }
    }

    // ---------- 3. Light-Speed Twins ----------
    function renderTwins() {
      stage.appendChild(hostSay("Slide the spaceship faster and faster. One twin stays on Earth, the other flies for 10 years of Earth time. Watch how much less the travelling twin ages."));
      var wrap = el("div", "albie2-games-twins");
      var label = el("label", "albie2-games-slider-label", "Spaceship Speed");
      label.htmlFor = "albie2-games-speed";
      var slider = el("input", "albie2-games-slider");
      slider.type = "range";
      slider.id = "albie2-games-speed";
      slider.min = "0"; slider.max = "99"; slider.step = "1"; slider.value = "50";
      var speedOut = el("p", "albie2-games-speed");
      var track = el("div", "albie2-games-track");
      track.setAttribute("aria-hidden", "true");
      var ship = el("div", "albie2-games-ship");
      ship.appendChild(el("span", null, "\u25B6"));
      track.appendChild(ship);
      var stats = el("div", "albie2-games-stats");
      stats.setAttribute("aria-live", "polite");
      wrap.appendChild(label);
      wrap.appendChild(slider);
      wrap.appendChild(speedOut);
      wrap.appendChild(track);
      wrap.appendChild(stats);
      stage.appendChild(wrap);
      var done = el("div");
      stage.appendChild(done);
      var finished = false;

      function twin(name, years, cls) {
        var t = el("div", "albie2-games-twin " + cls);
        t.appendChild(el("span", "albie2-games-twin-name", name));
        t.appendChild(el("strong", null, years.toFixed(2) + " years"));
        t.appendChild(el("small", null, "older after the trip"));
        return t;
      }
      function update() {
        var pct = Number(slider.value);
        var beta = pct / 100;
        var r = gamesTwinTrip(beta, 10);
        speedOut.textContent = pct + "% of the speed of light";
        slider.setAttribute("aria-valuetext", pct + " percent of the speed of light");
        ship.style.transform = "translateX(" + (pct / 99 * Math.max(0, track.clientWidth - 34)).toFixed(1) + "px)";
        clear(stats);
        var g = el("div", "albie2-games-stat");
        g.appendChild(el("strong", null, "\u03b3 = " + r.gamma.toFixed(3)));
        g.appendChild(el("span", null, "time dilation factor"));
        stats.appendChild(g);
        stats.appendChild(twin("Twin on Earth", r.earthYears, "is-earth"));
        stats.appendChild(twin("Travelling Twin", r.travellerYears, "is-traveller"));
        var d = el("p", "albie2-games-lead");
        d.textContent = r.difference < 0.005
          ? "At this speed the difference is tiny."
          : "The travelling twin ages " + r.difference.toFixed(2) + " years less.";
        stats.appendChild(d);
        wrap.setAttribute("data-gamma", r.gamma.toFixed(6));
      }
      slider.addEventListener("input", function () {
        update();
        if (!finished) {
          finished = true;
          done.appendChild(el("p", "albie2-games-note", "Using \u03b3 = 1 / \u221a(1 \u2212 v\u00b2/c\u00b2). This simple version compares steady speeds and leaves out the speeding up and turning round."));
          done.appendChild(factCard("twins"));
          done.appendChild(endRow("twins"));
        }
      });
      update();
    }

    // ---------- 4. Photon Catcher ----------
    function renderPhoton() {
      var colours = [
        { name: "Red", freq: "low", css: "#DC2626" },
        { name: "Orange", freq: "low", css: "#C2410C" },
        { name: "Yellow", freq: "middle", css: "#A16207" },
        { name: "Green", freq: "middle", css: "#047857" },
        { name: "Blue", freq: "high", css: "#2563EB" },
        { name: "Violet", freq: "highest", css: "#9333EA" }
      ];
      var threshold = 3; // green and above
      var chosen = 0;
      var brightness = 1;
      stage.appendChild(hostSay("Choose a colour of light and a brightness, then shine it on the metal plate. Can you free some electrons?"));
      var scene = el("div", "albie2-games-photon");
      scene.setAttribute("aria-hidden", "true");
      var beam = el("div", "albie2-games-beam");
      var plate = el("div", "albie2-games-plate");
      scene.appendChild(beam);
      scene.appendChild(plate);
      var electrons = [];
      for (var i = 0; i < 9; i++) {
        var e = el("span", "albie2-games-electron");
        e.style.left = (12 + i * 9.5) + "%";
        scene.appendChild(e);
        electrons.push(e);
      }
      stage.appendChild(scene);
      var colourRow = el("div", "albie2-games-colours");
      colourRow.setAttribute("role", "group");
      colourRow.setAttribute("aria-label", "Light colour");
      colours.forEach(function (c, i) {
        var b = button("albie2-games-colour", c.name);
        b.style.setProperty("--pc", c.css);
        b.setAttribute("data-colour", c.name.toLowerCase());
        b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        b.addEventListener("click", function () {
          chosen = i;
          Array.prototype.forEach.call(colourRow.children, function (x) { x.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          paint();
        });
        colourRow.appendChild(b);
      });
      stage.appendChild(colourRow);
      var bLabel = el("label", "albie2-games-slider-label", "Brightness");
      bLabel.htmlFor = "albie2-games-bright";
      var bSlider = el("input", "albie2-games-slider");
      bSlider.type = "range";
      bSlider.id = "albie2-games-bright";
      bSlider.min = "1"; bSlider.max = "3"; bSlider.step = "1"; bSlider.value = "1";
      var bOut = el("p", "albie2-games-speed");
      stage.appendChild(bLabel);
      stage.appendChild(bSlider);
      stage.appendChild(bOut);
      var shine = button("albie2-games-btn albie2-games-btn-shine", "Shine the Light");
      stage.appendChild(shine);
      var result = el("div", "albie2-games-feedback");
      result.setAttribute("aria-live", "polite");
      stage.appendChild(result);
      var done = el("div");
      stage.appendChild(done);
      var tries = 0;

      function paint() {
        beam.style.background = "linear-gradient(180deg," + colours[chosen].css + ",rgba(255,255,255,0))";
        beam.style.opacity = String(0.35 + brightness * 0.2);
        bOut.textContent = ["", "Dim", "Medium", "Bright"][brightness];
      }
      bSlider.addEventListener("input", function () { brightness = Number(bSlider.value); paint(); });
      shine.addEventListener("click", function () {
        var r = gamesPhotoelectric(chosen, threshold, brightness);
        scene.setAttribute("data-emitted", r.emitted ? "yes" : "no");
        scene.setAttribute("data-electrons", String(r.electrons));
        beam.classList.remove("is-on");
        void beam.offsetWidth;
        beam.classList.add("is-on");
        electrons.forEach(function (e, i) {
          e.classList.remove("is-free");
          if (i < r.electrons * 3) {
            void e.offsetWidth;
            e.classList.add("is-free");
          }
        });
        clear(result);
        result.className = "albie2-games-feedback " + (r.emitted ? "is-right" : "is-wrong");
        if (r.emitted) {
          result.appendChild(el("strong", null, "Electrons popped out!"));
          result.appendChild(el("p", null, colours[chosen].name + " light is above the threshold frequency. Brightness " + ["", "dim", "medium", "bright"][brightness] + " set free " + r.electrons * 3 + " electrons. Brighter light frees more electrons."));
        } else {
          result.appendChild(el("strong", null, "No electrons this time."));
          result.appendChild(el("p", null, colours[chosen].name + " light is below the threshold frequency, so no electrons leave, however bright it is. Try green, blue or violet."));
        }
        tries++;
        if (tries === 1) {
          done.appendChild(factCard("photon"));
          done.appendChild(endRow("photon"));
        }
      });
      paint();
    }

    // ---------- 5. Brownian Jiggle ----------
    function renderBrownian() {
      stage.appendChild(hostSay("Look through my microscope. A tiny pollen grain is jiggling about in water. What do you think is making it move?"));
      var scope = el("div", "albie2-games-scope");
      scope.setAttribute("role", "img");
      scope.setAttribute("aria-label", "A pollen grain jiggling in water, bumped by tiny invisible molecules");
      var grain = el("div", "albie2-games-grain");
      scope.appendChild(grain);
      var mols = [];
      for (var i = 0; i < 14; i++) {
        var m = el("i", "albie2-games-molecule");
        scope.appendChild(m);
        mols.push({ node: m, x: Math.random(), y: Math.random(), a: Math.random() * Math.PI * 2 });
      }
      stage.appendChild(scope);
      var reveal = button("albie2-games-btn albie2-games-btn-reveal", "Show the Molecules");
      reveal.setAttribute("aria-pressed", "false");
      stage.appendChild(reveal);
      var guessTitle = el("h3", "albie2-games-question", "What Is Making It Jiggle?");
      stage.appendChild(guessTitle);
      var guesses = el("div", "albie2-games-options");
      var feedback = el("div", "albie2-games-feedback");
      feedback.setAttribute("aria-live", "polite");
      stage.appendChild(guesses);
      stage.appendChild(feedback);
      var done = el("div");
      stage.appendChild(done);

      var gx = 0.5, gy = 0.5, vx = 0, vy = 0;
      function place() {
        var w = scope.clientWidth, h = scope.clientHeight;
        grain.style.transform = "translate(" + (gx * w - 14).toFixed(1) + "px," + (gy * h - 14).toFixed(1) + "px)";
        mols.forEach(function (m) {
          m.node.style.transform = "translate(" + (m.x * w - 3).toFixed(1) + "px," + (m.y * h - 3).toFixed(1) + "px)";
        });
      }
      function step() {
        vx += (Math.random() - 0.5) * 0.012; vy += (Math.random() - 0.5) * 0.012;
        vx *= 0.9; vy *= 0.9;
        gx += vx; gy += vy;
        if (gx < 0.08 || gx > 0.92) { vx = -vx; gx = Math.max(0.08, Math.min(0.92, gx)); }
        if (gy < 0.08 || gy > 0.92) { vy = -vy; gy = Math.max(0.08, Math.min(0.92, gy)); }
        mols.forEach(function (m) {
          m.a += (Math.random() - 0.5) * 1.2;
          m.x += Math.cos(m.a) * 0.012; m.y += Math.sin(m.a) * 0.012;
          if (m.x < 0.02 || m.x > 0.98) m.a = Math.PI - m.a;
          if (m.y < 0.02 || m.y > 0.98) m.a = -m.a;
          m.x = Math.max(0.02, Math.min(0.98, m.x)); m.y = Math.max(0.02, Math.min(0.98, m.y));
        });
        place();
        gamesFrame = requestAnimationFrame(step);
      }
      reveal.addEventListener("click", function () {
        var on = reveal.getAttribute("aria-pressed") !== "true";
        reveal.setAttribute("aria-pressed", on ? "true" : "false");
        scope.classList.toggle("show-molecules", on);
        reveal.textContent = on ? "Hide the Molecules" : "Show the Molecules";
      });
      var options = [
        { t: "Invisible molecules bumping into it", ok: true },
        { t: "The pollen grain is alive and swimming", ok: false },
        { t: "A magnet under the microscope", ok: false }
      ];
      var answered = false;
      gamesShuffle(options).forEach(function (o) {
        var b = button("albie2-games-option albie2-games-tone-" + (o.ok ? "green" : "violet"), o.t);
        b.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          Array.prototype.forEach.call(guesses.children, function (x) { x.disabled = true; });
          b.classList.add(o.ok ? "albie2-games-correct" : "albie2-games-wrong");
          clear(feedback);
          feedback.className = "albie2-games-feedback " + (o.ok ? "is-right" : "is-wrong");
          feedback.appendChild(el("strong", null, o.ok ? "Yes, that's right!" : "Good guess! The answer is invisible molecules bumping into it."));
          feedback.appendChild(el("p", null, "Water is made of tiny molecules that never stop moving. They bump the grain from all sides, and because the bumps are uneven, the grain jiggles."));
          scope.classList.add("show-molecules");
          reveal.setAttribute("aria-pressed", "true");
          reveal.textContent = "Hide the Molecules";
          done.appendChild(factCard("brownian"));
          done.appendChild(endRow("brownian"));
          feedback.scrollIntoView({ block: "nearest" });
        });
        guesses.appendChild(b);
      });
      place();
      if (reducedMotion()) {
        // Show a short dotted trail of earlier positions instead of moving the grain.
        for (var k = 0; k < 6; k++) {
          var dot = el("i", "albie2-games-trail");
          dot.style.transform = "translate(" + (20 + k * 22) + "px," + (30 + (k % 2 ? 26 : 0) + k * 6) + "px)";
          scope.appendChild(dot);
        }
      } else {
        gamesFrame = requestAnimationFrame(step);
      }
    }
  }
  // ALBIE_GAMES_UI_END
})();
