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
  var closeBtn = el("button", "albie2-close", "\u00d7");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close Ask Albie");
  banner.appendChild(nextBtn);
  banner.appendChild(closeBtn);
  var head = el("div", "albie2-head");
  var headAv = el("img", "albie2-head-avatar");
  headAv.src = base + "albie-2-avatar.webp";
  headAv.alt = "Albie";
  var title = el("div", "albie2-title");
  title.appendChild(el("strong", null, "Ask Albie"));
  title.appendChild(el("small", null, "Your friendly science-wizard AI buddy"));
  head.appendChild(headAv);
  head.appendChild(title);
  panel.appendChild(banner);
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
  searchInput.addEventListener("input", function () { renderResults(searchInput.value); });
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
  autoLabel.appendChild(autoBox);
  autoLabel.appendChild(document.createTextNode("Read replies aloud"));
  toolbar.appendChild(autoLabel);

  var msgs = el("div", "albie2-msgs");
  msgs.setAttribute("aria-live", "polite");

  body.appendChild(chips);
  body.appendChild(searchForm);
  body.appendChild(results);
  body.appendChild(toolbar);
  body.appendChild(msgs);

  var foot = el("form", "albie2-foot");
  var input = el("textarea");
  input.rows = 1;
  input.placeholder = isWebsite ? "Ask Albie anything..." : "Ask me anything, I will keep it simple";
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
  function openPanel() {
    panel.classList.add("albie2-open");
    launcher.classList.add("albie2-hidden");
    avatarBtn.setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      addAlbie("Hello, friend! I am Albie, your friendly science-wizard AI buddy. New to AI? Brilliant, that is my favourite kind of friend. Ask me anything and I will make it simple, read it aloud, or show you where to go.");
    }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 80);
  }
  function closePanel(focusBack) {
    panel.classList.remove("albie2-open");
    launcher.classList.remove("albie2-hidden");
    avatarBtn.setAttribute("aria-expanded", "false");
    stopAudio();
    if (focusBack !== false) avatarBtn.focus({ preventScroll: true });
  }
  avatarBtn.addEventListener("click", openPanel);
  pill.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", function () { closePanel(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("albie2-open")) { e.stopPropagation(); closePanel(true); }
  }, true);

  // ---------- Chat ----------
  var history = [];
  var busy = false;

  function scrollDown() { body.scrollTop = body.scrollHeight; }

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
      speakAloud(text, speak);
    });
    row.appendChild(m);
    row.appendChild(speak);
    msgs.appendChild(row);
    scrollDown();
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
    busy = true;
    sendBtn.disabled = true;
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

  // ---------- Voice: original Albie voice, with browser speech fallback ----------
  var audio = null;
  var currentSpeak = null;
  function resetSpeak() {
    if (currentSpeak) { currentSpeak.setAttribute("aria-pressed", "false"); currentSpeak.textContent = "Read aloud"; }
    currentSpeak = null;
  }
  function stopAudio() {
    if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    resetSpeak();
  }
  function browserSpeak(text, btn) {
    if (!window.speechSynthesis) { resetSpeak(); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98; u.pitch = 1.05;
    var voices = window.speechSynthesis.getVoices() || [];
    var pick = voices.filter(function (v) { return /en[-_]GB/i.test(v.lang); })[0] || voices.filter(function (v) { return /^en/i.test(v.lang); })[0];
    if (pick) u.voice = pick;
    u.onend = resetSpeak;
    u.onerror = resetSpeak;
    window.speechSynthesis.speak(u);
  }
  function speakAloud(text, btn) {
    stopAudio();
    currentSpeak = btn;
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Stop";
    fetch(apiBase + "/api/albie/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 1200) })
    }).then(function (r) {
      var type = r.headers.get("content-type") || "";
      if (!r.ok || type.indexOf("audio") === -1) throw new Error("fallback");
      return r.blob();
    }).then(function (blob) {
      if (currentSpeak !== btn) return;
      var url = URL.createObjectURL(blob);
      audio = new Audio(url);
      audio.onended = function () { URL.revokeObjectURL(url); resetSpeak(); };
      audio.onerror = function () { URL.revokeObjectURL(url); browserSpeak(text, btn); };
      return audio.play().catch(function () { browserSpeak(text, btn); });
    }).catch(function () {
      if (currentSpeak !== btn) return;
      browserSpeak(text, btn);
    });
  }
})();
