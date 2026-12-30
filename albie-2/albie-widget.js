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
    { label: "DALI Three", words: ["dali three", "three", "video", "studio", "creative"], run: goTo("/products/dali-three/") },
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
  function stopMotionAnims() {
    stopShapeLoop();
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
      S.rain.push(radialSprite(128, [[0, "hsla(" + hh + ",100%,62%,0.95)"], [0.25, "hsla(" + hh + ",100%,55%,0.6)"], [0.55, "hsla(" + hh + ",100%,50%,0.22)"], [1, "hsla(" + hh + ",100%,50%,0)"]]));
    }
    fxSprites = S;
    return S;
  }
  function stamp(ctx, spr, x, y, radius, alpha) {
    if (alpha <= 0.004 || radius <= 0.2) return;
    ctx.globalAlpha = alpha > 1 ? 1 : alpha;
    ctx.drawImage(spr, x - radius, y - radius, radius * 2, radius * 2);
  }

  // v7 rainbow: vivid spectral colour. Colours are precomputed strings (no per-frame allocation).
  var RAIN_N = 24;
  var RAIN = [], RAIN_SOFT = [];
  for (var ri = 0; ri < RAIN_N; ri++) {
    RAIN.push("hsl(" + (ri * 360 / RAIN_N).toFixed(1) + ",100%,56%)");
    RAIN_SOFT.push("hsl(" + (ri * 360 / RAIN_N).toFixed(1) + ",100%,68%)");
  }
  function rainIdx(h) { var i = Math.floor((((h % 360) + 360) % 360) / (360 / RAIN_N)); return i >= RAIN_N ? RAIN_N - 1 : i; }

  // Side-profile Albie aiming poses, packed in one atlas.
  var sideArt = null;
  function loadSideArt() {
    if (!sideArt) {
      sideArt = new Image();
      sideArt.decoding = "async";
      sideArt.src = base + "albie-2-side.webp";
    }
    return sideArt;
  }

  function runIntro() {
    fxShowDone = false;
    stopFxLinger();
    var g = shapeGeometry();
    resetDrawCache();
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.max(1, Math.round(g.vw * dpr));
    fxCanvas.height = Math.max(1, Math.round(g.vh * dpr));
    fxCanvas.classList.add("albie2-fx-on");
    var ctx = fxCanvas.getContext("2d");
    var SPR = ensureSprites();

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
    var BEAM_START = 80, BEAM_MS = 900, MEET = BEAM_START + BEAM_MS; // 980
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

    // Veil: deep space behind the show, with the panel interior and Albie kept clear.
    function drawVeil(t, revealTop) {
      var vIn = smoother(clamp01(t / 150));
      var vOut = 1 - smoother(clamp01((t - 4180) / 510));
      var va = vIn * vOut;
      if (va <= 0.004) return 0;
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = va * 0.9;
      ctx.fillStyle = "#03061a";
      ctx.fillRect(0, 0, g.vw, g.vh);
      // Nebula tints around the panel.
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = va * 0.55;
      stamp(ctx, SPR.violet, panelCx - panelW * 0.2, panelCy - panelH * 0.25, Math.max(panelW, panelH) * 0.75, va * 0.22);
      stamp(ctx, SPR.magenta, f.r, f.b, Math.max(panelW, panelH) * 0.55, va * 0.12);
      stamp(ctx, SPR.cyan, f.l, f.t, Math.max(panelW, panelH) * 0.5, va * 0.12);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(s.ph + t * s.sp));
        ctx.globalAlpha = va * tw * 0.85;
        ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      // Keep Albie bright: clear the veil over his icon.
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      var ir = Math.max(g.icon.r - g.icon.l, g.icon.b - g.icon.t) / 2 + 4;
      var ig = ctx.createRadialGradient(g.iconCx, g.iconCy, ir * 0.7, g.iconCx, g.iconCy, ir * 1.35);
      ig.addColorStop(0, "rgba(0,0,0,1)");
      ig.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.arc(g.iconCx, g.iconCy, ir * 1.35, 0, Math.PI * 2); ctx.fill();
      // Keep the revealed chat crisp: clear the veil inside the revealed part of the panel.
      if (revealTop > f.t + 1) {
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
        for (var k = 0; k <= maxIdx; k += 2) {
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
          for (var q2 = 0; q2 < sg.length; q2 += 4) { ctx.moveTo(sg[q2], sg[q2 + 1]); ctx.lineTo(sg[q2 + 2], sg[q2 + 3]); }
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
      for (var k = 0; k <= maxIdx; k += 3) {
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
      function strokeBuckets(lw, alpha, soft) {
        if (alpha <= 0.004) return;
        ctx.lineWidth = lw;
        ctx.globalAlpha = alpha > 1 ? 1 : alpha;
        for (var bb = 0; bb < RAIN_N; bb++) {
          var sg2 = buckets[bb];
          if (!sg2.length) continue;
          ctx.strokeStyle = soft ? RAIN_SOFT[bb] : RAIN[bb];
          ctx.beginPath();
          for (var q3 = 0; q3 < sg2.length; q3 += 4) { ctx.moveTo(sg2[q3], sg2[q3 + 1]); ctx.lineTo(sg2[q3 + 2], sg2[q3 + 3]); }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      // Wide colour halo, saturated body, brighter colour centre. White core stays hairline.
      strokeBuckets(11, 0.32 * trailAlpha, false);
      strokeBuckets(5.2, 0.95 * trailAlpha, false);
      strokeBuckets(2.4, 0.95 * trailAlpha, true);
      strokeBuckets(0.8, 0.5 * trailAlpha, true);

      // Comet tail: tapering bright rainbow segments behind the head.
      if (!beamDone) {
        var tailStart = Math.max(0, Math.floor((bp - cometSpan / path.total) * (pts.length - 1)));
        for (var c = tailStart + 1; c <= maxIdx + 1; c++) {
          var a = pts[c - 1];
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

    function drawHexHolo(t, scanY) {
      var holoIn = smoother(clamp01((t - SCAN_START) / 160));
      var holoOut = 1 - smoother(clamp01((t - SCAN_END + 60) / 520));
      var holoA = holoIn * holoOut;
      if (holoA <= 0.005) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      roundedRectPath(ctx, f.l, f.t, panelW, panelH, rad);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(f.l, f.t, panelW, Math.max(0, scanY - f.t));
      ctx.clip();

      var hexR = 24;
      var dx = hexR * 1.5;
      var dy = hexR * Math.sqrt(3);
      function strokeHexGrid(ox, col, al, lw) {
        ctx.strokeStyle = col;
        ctx.globalAlpha = al;
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (var colI = -1; colI * dx <= panelW + hexR * 2; colI++) {
          var cx = f.l + colI * dx + ox;
          var yOff = (colI & 1) ? dy * 0.5 : 0;
          for (var rowI = -1; rowI * dy <= panelH + dy; rowI++) {
            var cy = f.t + rowI * dy + yOff;
            if (cy - hexR > scanY + 6) continue;
            for (var v = 0; v < 6; v++) {
              var a = (v * Math.PI) / 3;
              var vx = cx + Math.cos(a) * hexR;
              var vy = cy + Math.sin(a) * hexR;
              if (v === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
          }
        }
        ctx.stroke();
      }
      // Rainbow holographic lattice: each hexagon takes a spectral hue from its diagonal
      // position, flowing slowly, so the formation shimmers through the full spectrum.
      var hb = [];
      for (var hbi = 0; hbi < RAIN_N; hbi++) hb.push([]);
      for (var colI = -1; colI * dx <= panelW + hexR * 2; colI++) {
        var hcx = f.l + colI * dx;
        var yOff = (colI & 1) ? dy * 0.5 : 0;
        for (var rowI = -1; rowI * dy <= panelH + dy; rowI++) {
          var hcy = f.t + rowI * dy + yOff;
          if (hcy - hexR > scanY + 6) continue;
          hb[rainIdx((colI * dx + rowI * dy) * 0.75 - t * 0.12)].push(hcx, hcy);
        }
      }
      for (var pass = 0; pass < 2; pass++) {
        ctx.lineWidth = pass === 0 ? 5 : 1.6;
        for (var hbj = 0; hbj < RAIN_N; hbj++) {
          var cells = hb[hbj];
          if (!cells.length) continue;
          ctx.strokeStyle = pass === 0 ? RAIN[hbj] : RAIN_SOFT[hbj];
          ctx.globalAlpha = holoA * (pass === 0 ? 0.3 : 1);
          ctx.beginPath();
          for (var cc2 = 0; cc2 < cells.length; cc2 += 2) {
            for (var v = 0; v < 6; v++) {
              var va2 = (v * Math.PI) / 3;
              var vx = cells[cc2] + Math.cos(va2) * hexR;
              var vy = cells[cc2 + 1] + Math.sin(va2) * hexR;
              if (v === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
          }
          ctx.stroke();
        }
      }

      // Glowing nodes where hexes meet, twinkling gently.
      ctx.fillStyle = "#FFFFFF";
      var nIdx = 0;
      for (var colJ = 0; colJ * dx <= panelW + hexR; colJ++) {
        for (var rowJ = 0; rowJ * dy <= panelH + dy; rowJ++) {
          nIdx++;
          if (nIdx % 3 !== 0) continue;
          var nx = f.l + colJ * dx + hexR;
          var ny = f.t + rowJ * dy + ((colJ & 1) ? dy * 0.5 : 0);
          if (ny > scanY) continue;
          var twk = 0.5 + 0.5 * Math.sin(t * 0.012 + nIdx);
          stamp(ctx, SPR.rain[rainIdx((nx - f.l + ny - f.t) * 0.75 - t * 0.12)], nx, ny, 8, holoA * (0.5 + 0.5 * twk));
        }
      }

      // Circuit traces running across the hologram.
      ctx.lineCap = "round";
      for (var c = 0; c < circuits.length; c++) {
        var cc = circuits[c];
        ctx.strokeStyle = RAIN_SOFT[rainIdx(cc.hue + t * 0.15)];
        ctx.globalAlpha = holoA * 0.95;
        ctx.lineWidth = 2;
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
        var wash = ctx.createLinearGradient(0, Math.max(f.t, scanY - 120), 0, scanY);
        wash.addColorStop(0, "rgba(90,40,255,0)");
        wash.addColorStop(0.55, "hsla(" + ((t * 0.2) % 360).toFixed(0) + ",100%,55%," + (0.2 * holoA).toFixed(3) + ")");
        wash.addColorStop(1, "hsla(" + ((t * 0.2 + 120) % 360).toFixed(0) + ",100%,58%," + (0.45 * holoA).toFixed(3) + ")");
        ctx.globalAlpha = 1;
        ctx.fillStyle = wash;
        ctx.fillRect(f.l, Math.max(f.t, scanY - 120), panelW, 120);
      }
      ctx.restore();
    }

    var chipNodes = chips.querySelectorAll(".albie2-chip");

    // -----------------------------------------------------------------------
    // v8 cartoon Albie: side profile with a separate shoulder-mounted toy launcher.
    // He swings between measured targets, changes lower corners halfway through,
    // and each rainbow blast lands as a firework that reveals its item.
    // -----------------------------------------------------------------------
    var sideArt = loadSideArt();

    // Show timing (ms). Beam/collision/scan timing above is unchanged.
    var SHOW_IN = 1560, SHOW_READY = 1940;
    var SHOT_FIRST = 2200, SHOT_LAST_FIRE = 3910, BLAST_FLIGHT = 220;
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
      shots.push({ node: shotNodes[sn], fire: fireAt, land: fireAt + BLAST_FLIGHT,
                   side: SWITCH_SHOT > 0 && sn >= SWITCH_SHOT ? 1 : 0,
                   hue: sn * (360 / Math.max(1, shotCount)) });
    }
    // Keep every flight shorter than the gap if a site supplies many more targets.
    for (var sf = 0; sf < shots.length - 1; sf++) {
      shots[sf].land = shots[sf].fire + Math.min(BLAST_FLIGHT, (shots[sf + 1].fire - shots[sf].fire) * 0.6);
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
      bursts.push({ x: x, y: y, t0: tLand, hue: hue });
      ripples.push({ t0: tLand, hue: hue });
      var fw = Math.max(0.78, Math.min(1.3, panelW / 370));
      for (var i = 0; i < 36; i++) {
        var ang = (i / 36) * Math.PI * 2 + rnd() * 0.16;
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
      ctx.globalCompositeOperation = "lighter";
      // Perimeter ripples: rainbow lines resonating around the chat box edge.
      for (var r = 0; r < ripples.length; r++) {
        var rp = ripples[r];
        var age = t - rp.t0;
        if (age < 0 || age > 2300) continue;
        var env = Math.min(1, age / 120) * (1 - smoother(clamp01((age - 1500) / 800)));
        if (env <= 0.01) continue;
        var phase = age * 0.006;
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
          var count = layer === 0 ? 24 : 14;
          var delay = layer * 70;
          var lp = clamp01((ba - delay) / (1000 - delay));
          if (ba < delay) continue;
          var expand = 1 - Math.exp(-5.2 * lp);
          var tailP = Math.max(0, lp - 0.25);
          var expandTail = 1 - Math.exp(-5.2 * tailP);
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
            ctx.strokeStyle = RAIN[rh];
            ctx.globalAlpha = bfade * 0.32;
            ctx.lineWidth = (layer === 0 ? 6.5 : 4.5) * (1 - lp) + 1;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xm, ym, x1, y1); ctx.stroke();
            ctx.strokeStyle = RAIN_SOFT[rh];
            ctx.globalAlpha = bfade * 0.95;
            ctx.lineWidth = (layer === 0 ? 2.5 : 1.8) * (1 - lp) + 0.6;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xm, ym, x1, y1); ctx.stroke();
            if (rs % 2 === 0) {
              var twinkle = 0.65 + 0.35 * Math.sin(ba * 0.025 + rs * 2.1);
              stamp(ctx, SPR.rain[rh], x1, y1, (layer === 0 ? 8 : 6) * (1 - lp * 0.5), bfade * twinkle);
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      // Embers: drift out, droop under gravity and twinkle as they fade.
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
        ctx.globalAlpha = al;
        ctx.fillStyle = RAIN_SOFT[hi];
        ctx.beginPath(); ctx.arc(ex, ey, em.r * 0.7, 0, Math.PI * 2); ctx.fill();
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
      var hr = headAv.getBoundingClientRect();
      var hx = hr.width ? hr.left + hr.width / 2 : f.l + 30;
      var hy = hr.height ? hr.top + hr.height / 2 : f.t + 28;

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
      ctx.globalCompositeOperation = "lighter";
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
        ctx.globalCompositeOperation = "lighter";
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
      ctx.globalCompositeOperation = "lighter";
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
      ctx.globalCompositeOperation = "lighter";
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

    runShapeLoop(function (t, now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, g.vw, g.vh);

      // Panel reveal progress (used to keep the revealed chat clear of the veil).
      var revealBottom = f.t;
      var sp = 0;
      if (t >= SCAN_START) {
        sp = smoother(clamp01((t - SCAN_START) / SCAN_MS));
        revealBottom = f.t + panelH * sp;
      }
      drawVeil(t, revealBottom);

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
        for (var sx = f.l + 10; sx < f.r - 5; sx += 26) stamp(ctx, SPR.rain[rainIdx((sx - f.l) * 1.1 - t * 0.25)], sx, scanY, 18, sop * 0.7);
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
      // 9. Cartoon Albie and his toy rocket launcher, firework landings and perimeter ripples.
      drawCartoonAlbie(t);
      drawEmbersAndRipples(t, 1);
      if (t >= INTRO_END) {
        fxShowDone = true;
        fxLinger = { start: now, base: INTRO_END, draw: drawEmbersAndRipples, dpr: dpr, vw: g.vw, vh: g.vh, end: INTRO_END + 2100 };
      }
      return t >= INTRO_END;
    });

    // 8. Contents materialise one by one with a subtle sci-fi flicker/slide. Chips pop individually.
    // Header and banner pop in as the hologram settles; every other item appears from the
    // firework burst of the blast that lands on it.
    var steps = [[head, 1380], [banner, 1500]];
    for (var c = 0; c < shots.length; c++) steps.push([shots[c].node, Math.round(shots[c].land)]);
    steps.push([scroller, 4420], [foot, 4460]);
    for (var i = 0; i < steps.length; i++) {
      play(steps[i][0], POP, { duration: POP_MS, delay: steps[i][1], easing: EASE_OUT, fill: "both" });
    }
  }
  // Continues drawing the lingering embers and perimeter ripples after the chat is usable.
  // The canvas is pointer-events: none, so taps and typing are never blocked.
  function startFxLinger() {
    stopFxLingerKeep();
    var L = fxLinger;
    if (!L) { hideFxCanvas(); return; }
    var lctx = fxCanvas.getContext("2d");
    function frame(now) {
      var t = L.base + (now - L.start);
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

  function settleIntro() {
    clearTimeout(motionTimer);
    motionTimer = null;
    if (motion !== "opening") return;
    motion = "open";
    stopMotionAnims();
    var linger = fxShowDone && fxLinger && !reducedMotion();
    panel.classList.remove("albie2-intro");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    if (linger) startFxLinger(); else hideFxCanvas();
    clearShapeStyles();
    setPartsInert(false);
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
    stopMotionAnims();
    panel.classList.remove("albie2-open", "albie2-closing");
    root.classList.remove("albie2-is-open");
    pillReturn();
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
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
    if (canAnimate()) {
      panel.classList.add("albie2-intro");
      setPartsInert(true);
      runIntro();
      // Safety net: the finished state is always reached, even if no animation event fires.
      motionTimer = setTimeout(settleIntro, INTRO_MS + 150);
    } else if (typeof panel.animate === "function" && reducedMotion()) {
      motion = "open";
      play(panel, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
      motionTimer = setTimeout(function () { motionTimer = null; stopMotionAnims(); }, FADE_MS + 100);
      focusAfterOpen();
    } else {
      motion = "open";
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
    panel.classList.remove("albie2-intro");
    shellEl.classList.remove("albie2-shell-on");
    fillEl.classList.remove("albie2-fill-on");
    clearKeyboard();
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
    if (motion === "opening") { settleIntro(); guardNextClick(); }
  }, true);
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
    if (motion === "opening") { settleIntro(); e.preventDefault(); e.stopPropagation(); }
  }, true);
  panel.addEventListener("keydown", function (e) {
    if (motion === "opening" && (e.key === "Enter" || e.key === " ")) {
      settleIntro();
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  pill.addEventListener("click", function () { launcherPress(); openPanel(); });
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
