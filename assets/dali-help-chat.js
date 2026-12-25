/* Ask Albie: guided help widget for www.dali-ai.co.uk (preview).
   Replaces the earlier DALI One concierge. Albie is a friendly cartoon Albert Einstein guide who points visitors
   in the right direction with ManyChat style quick reply buttons, and shares verified Albert Einstein quotes.
   Visitors can also type a question, and Albie matches keywords to the right guided answer.
   For open questions that match no keyword, Albie asks DALI One (OpenAI, xAI Grok and Google Gemini) through
   POST https://one.dali-ai.co.uk/api/widget/chat, and falls back to a helpful menu if that service cannot answer.
   Conversation history is kept in the page only (last 10 turns) and is not stored. The stylesheet loads once the page is idle. */
(function () {
  "use strict";
  if (window.__daliHelpChat) return;
  window.__daliHelpChat = true;

  /* ---- Settings: change the key here in one place ---- */
  var API_URL = "https://one.dali-ai.co.uk/api/widget/chat";
  var WIDGET_KEY = "dali_wk_www_concierge_2026";
  var MODE_CONSENSUS = "CONSENSUS";
  var HISTORY_MAX = 10;
  var TIMEOUT_MS = 20000;

  /* Root relative paths, so the widget works from the homepage and from subpages such as /pricing/ or /products/. */
  var CSS_HREF = "/assets/dali-help-chat.css";
  var ALBIE = "/assets/albie-avatar.jpg"; /* static portrait, also the fallback for reduced motion */
  var ALBIE_ANIM = "/assets/albie-avatar.gif"; /* looping Smile, Wave, Eureka, Thinking, Mind blown, Laughing, Tongue out, Thumbs up */
  var EMOTIONS = "/assets/albie/"; /* smile, wave, eureka, tongue, thinking, mindblown, laughing, thumbsup (160x160) */
  var VOICE = "https://one.dali-ai.co.uk/api/widget/voice/clip/"; /* pre-generated Albie voice clips in the Option 3 voice: welcome.mp3, quote-0.mp3 to quote-8.mp3 */
  var SUPPORT = "support@dali-ai.co.uk";
  var BUBBLE_KEY = "daliHelpBubbleSeen";
  var DALI_ONE = "https://one.dali-ai.co.uk";

  /* ---- Verified Albert Einstein quotes (text and year) ---- */
  var QUOTES = [
    { text: "Concern for man himself and his fate must always form the chief interest of all technical endeavours.", year: 1931 },
    { text: "Imagination is more important than knowledge. Knowledge is limited. Imagination encircles the world.", year: 1929 },
    { text: "Try not to become a man of success, but rather try to become a man of value.", year: 1955 },
    { text: "The important thing is not to stop questioning. Curiosity has its own reason for existing.", year: 1955 },
    { text: "Life is like riding a bicycle. To keep your balance, you must keep moving.", year: 1930 },
    { text: "I have no special talents. I am only passionately curious.", year: 1952 },
    { text: "Only a life lived for others is a life worthwhile.", year: 1932 },
    { text: "It is the supreme art of the teacher to awaken joy in creative expression and knowledge.", year: 1931 },
    { text: "A calm and modest life brings more happiness than the pursuit of success combined with constant restlessness.", year: 1922 }
  ];
  var HUMAN_LINES = [
    "AI moves quickly, and a little human warmth still matters most. That is the spirit behind DALI AI Systems.",
    "Technology is at its best when it helps people think, create and care for one another.",
    "Behind all of this technology there are people, and people are what matter most.",
    "Curiosity and kindness are human gifts, and good tools should help them grow."
  ];

  /* ---- Guided answers ---- */
  var MAIN = [
    { label: "Try DALI One (Free)", action: "daliOne", primary: true },
    { label: "See Pricing", action: "pricing" },
    { label: "Explore Products", action: "products" },
    { label: "Einstein Quote", action: "quote" },
    { label: "Contact Support", action: "support" }
  ];
  var MENU_ONLY = { label: "Main Menu", action: "menu" };

  var FLOWS = {
    menu: {
      text: "Of course. What would you like to do next?",
      buttons: MAIN
    },
    daliOne: {
      text: "**DALI One** brings **OpenAI**, **xAI Grok** and **Google Gemini** together in one place.\n\n- **5 free prompts per day** with no sign in\n- **10 free prompts per day** with free Google sign in\n\nGive it a go and see what three leading AI models can do together.",
      buttons: [
        { label: "Open DALI One", href: DALI_ONE, external: true, primary: true },
        { label: "See Pricing", action: "pricing" },
        MENU_ONLY
      ]
    },
    pricing: {
      text: "Here is our current pricing:\n\n- **DALI One:** from £12.99 a month\n- **DALI Suite:** £5.99 a week, £13.99 a month or £99.99 a year\n- **Standalone apps:** £3.99 a week, £9.99 a month or £69.99 a year\n\nThe full details are on our pricing page.",
      buttons: [
        { label: "View Pricing Page", href: "/pricing/", primary: true },
        { label: "Try DALI One (Free)", action: "daliOne" },
        MENU_ONLY
      ]
    },
    products: {
      text: "Here are our products. Tap one to open its page.",
      buttons: [
        { label: "DALI One", href: DALI_ONE, external: true, primary: true },
        { label: "DALI PAY", href: "/products/dali-pay/" },
        { label: "DALI BOOK", href: "/products/dali-book/" },
        { label: "DALI INVOICE", href: "/products/dali-invoice/" },
        { label: "DALI INTEL", href: "/products/dali-intel/" },
        { label: "DALI CHAT", href: "https://chat.dali-ai.co.uk", external: true },
        MENU_ONLY
      ]
    },
    support: {
      text: "Our support team is happy to help. Email us at **" + SUPPORT + "**, or send us a message through our contact page.",
      buttons: [
        { label: "Email Support", href: "mailto:" + SUPPORT, primary: true },
        { label: "Contact Page", href: "/contact/" },
        MENU_ONLY
      ]
    },
    pay: {
      text: "**DALI PAY** lets UK businesses share payment links and take card payments through Stripe.\n\n- DALI PAY: https://www.dali-ai.co.uk/products/dali-pay/",
      buttons: [{ label: "Open DALI PAY", href: "/products/dali-pay/", primary: true }, { label: "See Pricing", action: "pricing" }, MENU_ONLY]
    },
    book: {
      text: "**DALI BOOK** handles online bookings and deposits, with reminders and your own booking page.\n\n- DALI BOOK: https://www.dali-ai.co.uk/products/dali-book/",
      buttons: [{ label: "Open DALI BOOK", href: "/products/dali-book/", primary: true }, { label: "See Pricing", action: "pricing" }, MENU_ONLY]
    },
    invoice: {
      text: "**DALI INVOICE** creates branded invoices, issued, locked and tracked for you.\n\n- DALI INVOICE: https://www.dali-ai.co.uk/products/dali-invoice/",
      buttons: [{ label: "Open DALI INVOICE", href: "/products/dali-invoice/", primary: true }, { label: "See Pricing", action: "pricing" }, MENU_ONLY]
    },
    intel: {
      text: "**DALI INTEL** helps you see what changes on your competitors' public web pages, with clear summaries to support better decisions.\n\n- DALI INTEL: https://www.dali-ai.co.uk/products/dali-intel/",
      buttons: [{ label: "Open DALI INTEL", href: "/products/dali-intel/", primary: true }, { label: "See Pricing", action: "pricing" }, MENU_ONLY]
    },
    chat: {
      text: "**DALI CHAT** offers warm, friendly AI companions with natural voices, and it is free to use.\n\n- DALI CHAT: https://chat.dali-ai.co.uk",
      buttons: [{ label: "Open DALI CHAT", href: "https://chat.dali-ai.co.uk", external: true, primary: true }, MENU_ONLY]
    },
    connect: {
      text: "**DALI CONNECT** helps you send DALI payment, booking and invoice links.\n\n- DALI CONNECT: https://www.dali-ai.co.uk/products/dali-connect/",
      buttons: [{ label: "Open DALI Connect", href: "/products/dali-connect/", primary: true }, MENU_ONLY]
    },
    community: {
      text: "The **DALI Community Hub** is free to join.\n\n- Community Hub: https://www.dali-ai.co.uk/community/",
      buttons: [{ label: "Open Community Hub", href: "/community/", primary: true }, MENU_ONLY]
    },
    trial: {
      text: "Each DALI Suite plan starts with a **3 Day Free Trial**, and you can start it from the pricing page.",
      buttons: [{ label: "View Pricing Page", href: "/pricing/", primary: true }, { label: "Try DALI One (Free)", action: "daliOne" }, MENU_ONLY]
    },
    signin: {
      text: "**DALI One** brings OpenAI, xAI Grok and Google Gemini together. You can sign in with Google, Microsoft/Outlook, Facebook or Email.\n\n- Sign in: https://one.dali-ai.co.uk/login\n- Create a free account: https://one.dali-ai.co.uk/register",
      buttons: [{ label: "Open DALI One", href: DALI_ONE, external: true, primary: true }, MENU_ONLY]
    },
    business: {
      text: "**DALI AI Systems** builds custom AI and automation for businesses. Tell us what you need and we will point you in the right direction.\n\n- Contact us: https://www.dali-ai.co.uk/contact/",
      buttons: [{ label: "Contact Page", href: "/contact/", primary: true }, { label: "Explore Products", action: "products" }, MENU_ONLY]
    }
  };

  var RULES = [
    ["quote", /\b(einstein|quotes?|inspir\w*|human\w*|albie|albi|wisdom|motivat\w*)\b/],
    ["daliOne", /\b(dali one|super ai|free prompts?|try free|consensus|smart route|multi-model|multimodel|grok|gemini|openai|models?)\b/],
    ["pricing", /\b(pric\w*|plans?|costs?|how much|membership|suite|subscri\w*|£)\b/],
    ["trial", /\b(trial|3 day|three day)\b/],
    ["support", /\b(support|contact|e-?mail|speak to|talk to (a|someone)|help me)\b/],
    ["pay", /\b(dali pay|pay|payment|payments|paid|stripe)\b/],
    ["book", /\b(dali book|book|booking|bookings|deposit|deposits)\b/],
    ["invoice", /\b(dali invoice|invoice|invoices|invoicing)\b/],
    ["intel", /\b(dali intel|intel|competitor|competitors|tenders?)\b/],
    ["chat", /\b(dali chat|chat|companions?)\b/],
    ["connect", /\bconnect\b/],
    ["community", /\b(community|hub|superchat)\b/],
    ["signin", /\b(sign in|sign up|log in|login|account|register)\b/],
    ["business", /\b(business|businesses|custom|bespoke|integrat\w*|enterprise)\b/],
    ["products", /\b(products?|apps?|explore)\b/],
    ["menu", /\b(menu|hello|hi|hey|start)\b/]
  ];

  function matchFlow(q) {
    var t = " " + q.toLowerCase().replace(/[?!.,;:()"]/g, " ").replace(/\s+/g, " ") + " ";
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(t)) return RULES[i][0];
    return null;
  }

  /* ---- Safe markdown-lite rendering (DOM nodes only, no innerHTML) ---- */
  var SAFE_LINK = /^https:\/\/(?:(?:[a-z0-9-]+\.)*dali-ai\.co\.uk|dali-super-ai\.fly\.dev)(?:[\/?#][^\s]*)?$/i;
  var INLINE = /(\*\*[^*\n]+\*\*)|(\[[^\]\n]+\]\(https:\/\/[^\s)]+\))|(https:\/\/[^\s<>()]+)|(support@dali-ai\.co\.uk)/g;

  function daliText(parent, text) {
    var re = /\bDALI\b/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var s = document.createElement("span");
      s.className = "dhc-dali";
      s.textContent = "DALI";
      parent.appendChild(s);
      last = m.index + 4;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function link(href, label, external) {
    var a = document.createElement("a");
    a.href = href;
    a.className = "dhc-a";
    if (external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    daliText(a, label);
    return a;
  }

  function inline(parent, text) {
    var last = 0, m;
    var re = new RegExp(INLINE.source, "g");
    while ((m = re.exec(text))) {
      if (m.index > last) daliText(parent, text.slice(last, m.index));
      var tok = m[0];
      if (m[1]) {
        var b = document.createElement("strong");
        inline(b, tok.slice(2, -2));
        parent.appendChild(b);
      } else if (m[2]) {
        var mm = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(tok);
        if (mm && SAFE_LINK.test(mm[2])) parent.appendChild(link(mm[2], mm[1], true));
        else daliText(parent, mm ? mm[1] : tok);
      } else if (m[3]) {
        var url = tok.replace(/[.,;:!?]+$/, ""), tail = tok.slice(url.length);
        if (SAFE_LINK.test(url)) parent.appendChild(link(url, url.replace(/^https:\/\//, ""), true));
        else daliText(parent, url);
        if (tail) parent.appendChild(document.createTextNode(tail));
      } else {
        parent.appendChild(link("mailto:" + SUPPORT, SUPPORT, false));
      }
      last = m.index + tok.length;
    }
    if (last < text.length) daliText(parent, text.slice(last));
  }

  function renderMarkdown(container, src) {
    var lines = String(src).replace(/\r/g, "").split("\n");
    var para = null, list = null;
    lines.forEach(function (raw) {
      var line = raw.replace(/^\s*#{1,6}\s+/, "").trim();
      if (!line) { para = null; list = null; return; }
      var li = /^(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
      if (li) {
        para = null;
        if (!list) { list = document.createElement("ul"); container.appendChild(list); }
        var item = document.createElement("li");
        inline(item, li[1]);
        list.appendChild(item);
        return;
      }
      list = null;
      if (!para) { para = document.createElement("p"); container.appendChild(para); }
      else para.appendChild(document.createElement("br"));
      inline(para, line);
    });
  }

  /* ---- Engine attribution (for open questions answered by DALI One) ---- */
  function friendlyModel(v) {
    var s = String(v || "").toLowerCase();
    if (!s) return "";
    if (/openai|gpt|^o[134]\b/.test(s)) return "OpenAI";
    if (/xai|grok/.test(s)) return "xAI Grok";
    if (/gemini|google/.test(s)) return "Google Gemini";
    return "";
  }
  function enginesFrom(data) {
    var list = data.modelsUsed || data.models;
    if (!Array.isArray(list)) list = list ? [list] : [];
    if (!list.length && (data.provider || data.model)) list = [data.provider || data.model];
    var names = [];
    list.forEach(function (v) {
      var n = friendlyModel(typeof v === "object" && v ? (v.provider || v.model || v.name) : v);
      if (n && names.indexOf(n) < 0) names.push(n);
    });
    if (!names.length) names = ["OpenAI", "xAI Grok", "Google Gemini"];
    return names;
  }

  /* ---- State ---- */
  var root, launch, bubble, panel, log, input, send, built = false;
  var history = [], busy = false, greeted = false, quoteIndex = -1, quoteCount = 0;

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var animatedImgs = [];
  function albieImg(cls, size, animated) {
    var img = document.createElement("img");
    img.className = cls; img.alt = ""; img.width = size; img.height = size; img.decoding = "async";
    if (animated) {
      animatedImgs.push(img);
      img.src = reduceMotion && reduceMotion.matches ? ALBIE : ALBIE_ANIM;
      img.onerror = function () { img.onerror = null; img.src = ALBIE; };
    } else {
      img.src = ALBIE;
    }
    return img;
  }
  if (reduceMotion && reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", function () {
      animatedImgs.forEach(function (img) { img.src = reduceMotion.matches ? ALBIE : ALBIE_ANIM; });
    });
  }
  function svgIcon(paths) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    paths.forEach(function (d) {
      var p = document.createElementNS(ns, "path");
      p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "2"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
      s.appendChild(p);
    });
    return s;
  }

  function scrollTo(m) { log.scrollTop = Math.max(0, m.offsetTop - log.offsetTop - 8); }

  /* ---- Three dots while Albie thinks, then a smooth word by word reveal (ChatGPT style) ----
     Only replies created in this page session are animated. Every timer belongs to one conversation
     generation, so Start Again cancels any pending thinking beat or reveal cleanly. */
  var THINK_MS = 750; /* natural thinking beat for instant guided replies, including every quote */
  var WORD_MS = 28;
  var REVEAL_MAX_MS = 4500; /* long replies speed up so they never drag */
  var chatGen = 0, revealTimers = [];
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
  function cancelReveals() {
    chatGen++;
    revealTimers.forEach(function (id) { clearTimeout(id); });
    revealTimers = [];
  }
  function motionReduced() { return !!(reduceMotion && reduceMotion.matches); }
  function nearBottom() { return !log || (log.scrollHeight - log.scrollTop - log.clientHeight) < 96; }
  function followIfNear(stick) { if (stick && log) log.scrollTop = log.scrollHeight; }
  function setBusy(on) {
    busy = on;
    if (send) send.disabled = on;
    if (log) log.classList.toggle("dhc-busy", on);
  }

  /* Guided replies (menu choices, keyword answers and every Einstein quote) are instant locally,
     so Albie shows the three dots for a short thinking beat before the reply starts to appear. */
  function guidedReply(build) {
    setBusy(true);
    var t = typing();
    scrollTo(t);
    later(function () {
      var stick = nearBottom();
      if (t.parentNode) t.parentNode.removeChild(t);
      var m = build();
      if (stick) scrollTo(m);
      revealWords(m, function () { setBusy(false); });
    }, THINK_MS);
  }

  function revealWords(wrap, done) {
    var finish = function () { if (done) done(); };
    if (!wrap || !wrap.parentNode) { finish(); return; }
    var body = wrap.querySelector(".dhc-bot");
    if (!body || motionReduced()) { finish(); return; }
    var nodes = [], walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      if (n.parentNode && n.parentNode.closest && n.parentNode.closest(".dhc-listen")) continue;
      nodes.push(n);
    }
    var words = [];
    nodes.forEach(function (node) {
      var parts = node.nodeValue.match(/\s*\S+\s*/g) || [node.nodeValue];
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        var span = el("span", "dhc-w");
        span.textContent = part;
        frag.appendChild(span);
        words.push(span);
      });
      node.parentNode.replaceChild(frag, node);
    });
    if (!words.length) { finish(); return; }
    wrap.classList.add("is-revealing");
    var step = WORD_MS;
    if (words.length * step > REVEAL_MAX_MS) step = Math.max(10, Math.floor(REVEAL_MAX_MS / words.length));
    var i = 0;
    function complete() {
      words.forEach(function (span) {
        var parent = span.parentNode;
        if (!parent) return;
        parent.replaceChild(document.createTextNode(span.textContent), span);
        parent.normalize();
      });
      wrap.classList.remove("is-revealing");
      finish();
    }
    function tick() {
      if (!wrap.parentNode) { finish(); return; }
      var stick = nearBottom();
      words[i].classList.add("is-shown");
      i++;
      followIfNear(stick);
      if (i < words.length) later(tick, step);
      else later(complete, 120);
    }
    later(tick, Math.min(step, 16));
  }


  function userMessage(text) {
    var m = el("div", "dhc-msg dhc-user");
    m.textContent = text;
    log.appendChild(m);
    return m;
  }

  function emotionImg(name) {
    var img = document.createElement("img");
    img.className = "dhc-mini-img"; img.src = EMOTIONS + (name || "smile") + ".jpg"; img.alt = "";
    img.width = 34; img.height = 34; img.decoding = "async"; img.loading = "lazy";
    img.onerror = function () { img.onerror = null; img.src = ALBIE; };
    return img;
  }

  function botShell(emotion) {
    var wrap = el("div", "dhc-reply");
    var row = el("div", "dhc-bot-row");
    var av = el("span", "dhc-mini-avatar", { "aria-hidden": "true" });
    av.appendChild(emotionImg(emotion));
    var m = el("div", "dhc-msg dhc-bot");
    row.appendChild(av); row.appendChild(m);
    wrap.appendChild(row);
    log.appendChild(wrap);
    return { wrap: wrap, body: m };
  }

  function quickReplies(wrap, buttons) {
    if (!buttons || !buttons.length) return;
    var box = el("div", "dhc-qr", { role: "group", "aria-label": "Quick replies" });
    buttons.forEach(function (b) {
      var node;
      if (b.href) {
        node = el("a", "dhc-qr-btn dhc-qr-link" + (b.primary ? " is-primary" : ""));
        node.href = b.href;
        if (b.external) { node.target = "_blank"; node.rel = "noopener noreferrer"; }
      } else {
        node = el("button", "dhc-qr-btn" + (b.primary ? " is-primary" : ""), { type: "button" });
        node.addEventListener("click", function () { choose(b.action, b.label); });
      }
      daliText(node, b.label);
      if (b.href && !/^mailto:/.test(b.href)) {
        var arrow = el("span", "dhc-qr-arrow", { "aria-hidden": "true" });
        arrow.textContent = "\u2197";
        node.appendChild(arrow);
      }
      box.appendChild(node);
    });
    wrap.appendChild(box);
  }

  /* ---- Listen to Albie ---- */
  var currentAudio = null, currentBtn = null, speaking = false;
  function plainSpeech(text) {
    var nl = String.fromCharCode(10);
    return String(text || "")
      .split(nl).map(function (line) { return line.replace(/^\s*(?:[-*\u2022]|\d+[.)])\s+/, "").trim(); }).filter(Boolean).map(function (line) { return line.replace(/:$/, "."); }).join(". ")
      .replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g, "$1")
      .replace(/https:\/\/[^\s<>()]+/g, "the link below")
      .replace(/\*\*/g, "")
      .replace(/\u00a3(\d+(?:\.\d+)?)\s*\/\s*mo\b/g, "$1 pounds a month")
      .replace(/\u00a3(\d+)\.(\d\d)/g, function (_, a, b) { return b === "00" ? a + " pounds" : a + " pounds " + Number(b); })
      .replace(/\u00a3(\d+)/g, "$1 pounds")
      .replace(/\.\s*\./g, ".")
      .replace(/\s+/g, " ")
      .trim();
  }
  function setListenState(btn, on) {
    if (!btn) return;
    btn.classList.toggle("is-playing", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Stop Albie" : "Listen to Albie");
    var label = btn.querySelector(".dhc-listen-label");
    if (label) label.textContent = on ? "Stop" : "Listen";
  }
  var currentSource = null, playToken = 0, audioCtx = null;
  var currentSources = [], currentAborter = null;
  var voiceCache = {}; /* text -> Promise<ArrayBuffer> of Albie's natural ElevenLabs voice */
  var VOICE_API = "https://one.dali-ai.co.uk/api/widget/voice";
  function stopListening() {
    playToken++;
    if (currentAudio) { try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {} currentAudio = null; }
    if (currentSource) { try { currentSource.onended = null; currentSource.stop(); } catch (e) {} currentSource = null; }
    if (currentAborter) { try { currentAborter.abort(); } catch (e) {} currentAborter = null; }
    currentSources.forEach(function (s) { try { s.onended = null; s.stop(); } catch (e) {} });
    currentSources = [];
    speaking = false;
    setListenState(currentBtn, false);
    currentBtn = null;
  }
  function setListenLabel(btn, text, loading) {
    if (!btn) return;
    var label = btn.querySelector(".dhc-listen-label");
    if (label) label.textContent = text;
    btn.classList.toggle("is-loading", !!loading);
    if (loading) btn.setAttribute("aria-label", "Loading Albie's voice");
  }
  function showRetry(btn) {
    if (currentBtn !== btn) return;
    stopListening();
    setListenLabel(btn, "Try again", false);
    btn.setAttribute("aria-label", "Albie's voice could not load. Tap to try again");
    btn.classList.add("is-retry");
  }
  /* iPhone Safari only lets audio start inside a tap, so the audio engine is unlocked straight away on the tap. */
  function unlockAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended" && audioCtx.resume) { var p = audioCtx.resume(); if (p && p.catch) p.catch(function () {}); }
      var b = audioCtx.createBuffer(1, 1, 22050);
      var s = audioCtx.createBufferSource();
      s.buffer = b; s.connect(audioCtx.destination); s.start(0);
    } catch (e) {}
    return audioCtx;
  }
  function playBuffer(ctx, buf, btn, token) {
    if (token !== playToken || currentBtn !== btn) return;
    var ab = buf.slice(0);
    var done = function (audioBuffer) {
      if (token !== playToken || currentBtn !== btn) return;
      try {
        var src = ctx.createBufferSource();
        src.buffer = audioBuffer;
        src.connect(ctx.destination);
        src.onended = function () { if (currentBtn === btn) stopListening(); };
        currentSource = src;
        setListenLabel(btn, "Stop", false);
        src.start(0);
      } catch (e) { showRetry(btn); }
    };
    var fail = function () { if (token === playToken) showRetry(btn); };
    try {
      var p = ctx.decodeAudioData(ab, done, fail);
      if (p && p.then) p.then(done, fail);
    } catch (e) { fail(); }
  }
  function fetchVoice(text, signal) {
    if (voiceCache[text]) return voiceCache[text];
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    var opts = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ widgetKey: WIDGET_KEY, text: text }) };
    if (ctrl) opts.signal = ctrl.signal;
    if (signal && ctrl) {
      if (signal.aborted) ctrl.abort();
      else signal.addEventListener("abort", function () { ctrl.abort(); });
    }
    var p = fetch(VOICE_API, opts).then(function (res) {
      clearTimeout(timer);
      var type = res.headers.get("Content-Type") || "";
      if (!res.ok || type.indexOf("audio/") !== 0) throw new Error("voice unavailable");
      return res.arrayBuffer();
    }, function (err) { clearTimeout(timer); throw err; });
    voiceCache[text] = p;
    p.catch(function () { delete voiceCache[text]; });
    return p;
  }
  var clipCache = {}; /* clip name -> Promise<ArrayBuffer> */
  function fetchClip(clip) {
    if (clipCache[clip]) return clipCache[clip];
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    var opts = { method: "GET", mode: "cors" };
    if (ctrl) opts.signal = ctrl.signal;
    var p = fetch(VOICE + clip, opts).then(function (res) {
      clearTimeout(timer);
      var type = res.headers.get("Content-Type") || "";
      if (!res.ok || type.indexOf("audio/") !== 0) throw new Error("clip unavailable");
      return res.arrayBuffer();
    }, function (err) { clearTimeout(timer); throw err; });
    clipCache[clip] = p;
    p.catch(function () { delete clipCache[clip]; });
    return p;
  }
  /* Sentence by sentence Albie playback: the first 1 or 2 sentences (about 90 to 180 characters) play as soon
     as they arrive, while later chunks (about 250 to 400 characters) are prefetched 2 at a time. */
  function splitAlbieChunks(input) {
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
  function decodeVoice(ctx, buf) {
    return new Promise(function (resolve, reject) {
      try {
        var p = ctx.decodeAudioData(buf.slice(0), resolve, reject);
        if (p && p.then) p.then(resolve, reject);
      } catch (e) { reject(e); }
    });
  }
  function playAlbieChunks(ctx, chunks, btn, token) {
    var alive = function () { return token === playToken && currentBtn === btn; };
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    currentAborter = ctrl;
    var jobs = [], nextToFetch = 0, activeFetches = 0;
    function startFetch(i) {
      activeFetches++;
      var job = fetchVoice(chunks[i], ctrl ? ctrl.signal : null).then(function (buf) { return decodeVoice(ctx, buf); });
      job.then(function () { activeFetches--; pump(); }, function () { activeFetches--; });
      jobs[i] = job;
    }
    function pump() {
      if (!alive()) return;
      while (nextToFetch < chunks.length && activeFetches < 2) { startFetch(nextToFetch); nextToFetch++; }
    }
    pump();
    var nextStart = 0, played = 0, total = chunks.length;
    function finishIfDone() { if (alive() && played >= total) stopListening(); }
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
        currentSources.push(src);
        currentSource = src;
        src.start(at);
        if (i === 0) setListenLabel(btn, "Stop", false);
        if (i + 1 < total) playFrom(i + 1);
      }, function () {
        if (!alive()) return;
        if (i === 0) { showRetry(btn); return; }
        total = i;
        finishIfDone();
      });
    }
    playFrom(0);
  }

  function listen(btn, clip, text) {
    if (currentBtn === btn) { stopListening(); return; }
    stopListening();
    currentBtn = btn;
    btn.classList.remove("is-retry");
    setListenState(btn, true);
    var token = playToken;
    if (clip) {
      /* Greeting and quote clips come from DALI One in the same Option 3 Albie voice, played through the Web Audio API. */
      var clipCtx = unlockAudio();
      if (!clipCtx) { showRetry(btn); return; }
      setListenLabel(btn, "Loading", true);
      fetchClip(clip).then(function (buf) {
        if (token !== playToken || currentBtn !== btn) return;
        playBuffer(clipCtx, buf, btn, token);
      }, function () { if (token === playToken) showRetry(btn); });
      return;
    }
    /* Every other reply is spoken by the same natural Albie voice (ElevenLabs) through DALI One. No device voice is ever used. */
    var ctx = unlockAudio();
    if (!ctx) { showRetry(btn); return; }
    var speech = plainSpeech(text).slice(0, 1500);
    setListenLabel(btn, "Loading", true);
    var albieChunks = splitAlbieChunks(speech);
    if (albieChunks.length > 1) {
      playAlbieChunks(ctx, albieChunks, btn, token);
      return;
    }
    fetchVoice(speech).then(function (buf) {
      if (token !== playToken || currentBtn !== btn) return;
      playBuffer(ctx, buf, btn, token);
    }, function () { if (token === playToken) showRetry(btn); });
  }
  function addListen(s, clip, text) {
    var btn = el("button", "dhc-listen", { type: "button", "aria-pressed": "false", "aria-label": "Listen to Albie", title: "Listen to Albie" });
    btn.appendChild(svgIcon(["M11 5L6 9H2v6h4l5 4V5z", "M15.5 8.5a5 5 0 0 1 0 7", "M19 5a10 10 0 0 1 0 14"]));
    var label = el("span", "dhc-listen-label");
    label.textContent = "Listen";
    btn.appendChild(label);
    btn.addEventListener("click", function () { listen(btn, clip, text); });
    s.body.appendChild(btn);
  }

  function botMessage(text, buttons, engines, emotion, clip) {
    var s = botShell(emotion);
    renderMarkdown(s.body, text);
    if (engines && engines.length) {
      var row = el("div", "dhc-engines");
      var lead = el("span", "dhc-pill dhc-pill-consensus");
      lead.textContent = "Answered by DALI One";
      row.appendChild(lead);
      engines.forEach(function (n) {
        var p = el("span", "dhc-pill dhc-pill-model dhc-m-" + n.toLowerCase().replace(/[^a-z]+/g, "-"));
        p.textContent = n;
        row.appendChild(p);
      });
      s.wrap.appendChild(row);
    }
    addListen(s, clip || null, text);
    quickReplies(s.wrap, buttons);
    return s.wrap;
  }

  function dayOfYear() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start - (now.getTimezoneOffset() - start.getTimezoneOffset()) * 60000) / 86400000);
  }

  function quoteMessage(next) {
    if (quoteIndex < 0) quoteIndex = dayOfYear() % QUOTES.length;
    else if (next) quoteIndex = (quoteIndex + 1) % QUOTES.length;
    var q = QUOTES[quoteIndex];
    var human = HUMAN_LINES[quoteCount % HUMAN_LINES.length];
    quoteCount++;
    var shown = quoteIndex;
    var moods = ["mindblown", "laughing", "tongue"];
    var s = botShell(moods[(quoteCount - 1) % moods.length]);
    var fig = el("blockquote", "dhc-quote");
    var t = el("p", "dhc-quote-text");
    t.textContent = "\u201C" + q.text + "\u201D";
    var by = el("footer", "dhc-quote-by");
    by.textContent = "Albert Einstein (" + q.year + ")";
    fig.appendChild(t); fig.appendChild(by);
    s.body.appendChild(fig);
    var h = el("p", "dhc-quote-human");
    h.textContent = human;
    s.body.appendChild(h);
    addListen(s, "quote-" + shown + ".mp3", q.text + " Albert Einstein, " + q.year + ". " + human);
    quickReplies(s.wrap, [
      { label: "Another Quote", action: "anotherQuote" },
      { label: "Try DALI One (Free)", action: "daliOne", primary: true },
      MENU_ONLY
    ]);
    return s.wrap;
  }

  function typing() {
    var s = botShell("thinking");
    s.body.classList.add("dhc-typing");
    s.body.setAttribute("aria-label", "Albie is thinking");
    for (var i = 0; i < 3; i++) s.body.appendChild(el("span", "dhc-dot"));
    return s.wrap;
  }

  var FLOW_EMOTION = {
    menu: "wave", daliOne: "eureka", pricing: "thumbsup", products: "smile", support: "smile",
    pay: "thumbsup", book: "thumbsup", invoice: "thumbsup", intel: "eureka", chat: "laughing",
    connect: "smile", community: "wave", trial: "thumbsup", signin: "eureka", business: "thinking"
  };

  function runFlow(name) {
    if (name === "quote") return quoteMessage(false);
    if (name === "anotherQuote") return quoteMessage(true);
    var f = FLOWS[name] || FLOWS.menu;
    return botMessage(f.text, f.buttons, null, FLOW_EMOTION[name] || "smile");
  }

  function greeting() {
    if (greeted) return;
    greeted = true;
    var g = botMessage("Hello, I'm Albie, your friendly guide to **DALI AI Systems**. How can I help you today?", MAIN, null, "wave", "welcome.mp3");
    revealWords(g);
  }

  function choose(action, label) {
    if (busy) return;
    var u = userMessage(label);
    scrollTo(u);
    guidedReply(function () { return runFlow(action); });
  }

  function pushHistory(role, content) {
    history.push({ role: role, content: String(content).slice(0, 4000) });
    if (history.length > HISTORY_MAX) history = history.slice(history.length - HISTORY_MAX);
  }

  /* Streamed Ask Albie reply (server-sent events): the words appear as the Consensus answer is written.
     Plain JSON replies (older servers) are handled exactly as before. */
  function readAlbieStream(res, onText) {
    var type = res.headers.get("Content-Type") || "";
    if (type.indexOf("text/event-stream") !== 0 || !res.body || !res.body.getReader) {
      if (!res.ok) throw new Error("status " + res.status);
      return res.json();
    }
    var reader = res.body.getReader();
    var decoder = typeof TextDecoder === "function" ? new TextDecoder() : null;
    var buf = "", text = "", done = null, failed = false;
    function handle(raw) {
      var event = "message", dataLines = [];
      raw.split("\n").forEach(function (line) {
        if (line.indexOf("event:") === 0) event = line.slice(6).trim();
        else if (line.indexOf("data:") === 0) dataLines.push(line.slice(5).replace(/^ /, ""));
      });
      if (!dataLines.length) return;
      var payload;
      try { payload = JSON.parse(dataLines.join("\n")); } catch (e) { return; }
      if (event === "delta" && typeof payload.text === "string") { text += payload.text; if (onText) onText(text); }
      else if (event === "replace" && typeof payload.text === "string") { text = payload.text; if (onText) onText(text); }
      else if (event === "done") done = payload;
      else if (event === "error") failed = true;
    }
    function step() {
      return reader.read().then(function (r) {
        if (r.value && decoder) buf += decoder.decode(r.value, { stream: true });
        buf = buf.replace(/\r\n/g, "\n");
        var idx;
        while ((idx = buf.indexOf("\n\n")) !== -1) { handle(buf.slice(0, idx)); buf = buf.slice(idx + 2); }
        if (!r.done) return step();
        if (buf.trim()) handle(buf);
        if (done) return done;
        if (!failed && text.trim()) return { reply: text };
        throw new Error("stream failed");
      });
    }
    return step();
  }
  function askApi(message, prior, onText) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    var opts = {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ widgetKey: WIDGET_KEY, message: message, prompt: message, mode: MODE_CONSENSUS, history: prior, stream: typeof ReadableStream !== "undefined" }),
      credentials: "omit"
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(API_URL, opts).then(function (res) {
      if (!res.ok) throw new Error("status " + res.status);
      return readAlbieStream(res, onText);
    }).then(function (data) {
      clearTimeout(timer);
      data = data || {};
      var reply = data.reply || data.answer || data.message || data.text;
      if (typeof reply !== "string" || !reply.trim()) throw new Error("empty reply");
      return { reply: reply.trim(), data: data };
    }, function (err) { clearTimeout(timer); throw err; });
  }

  var FOLLOW_UP = [
    { label: "Try DALI One (Free)", action: "daliOne", primary: true },
    { label: "Einstein Quote", action: "quote" },
    MENU_ONLY
  ];

  function submit(text) {
    var q = String(text || "").trim().slice(0, 1000);
    if (!q || busy) return;
    var u = userMessage(q);
    scrollTo(u);
    var flow = matchFlow(q);
    if (flow) {
      pushHistory("user", q);
      guidedReply(function () { return runFlow(flow); });
      return;
    }
    setBusy(true);
    var askedAt = Date.now();
    var prior = history.slice(Math.max(0, history.length - HISTORY_MAX));
    var t = typing();
    scrollTo(t);
    /* Streamed pieces are held back: the three dots stay until the full reply is ready, then it is revealed word by word.
       (The earlier partial renderer referred to an undefined cleanPartial, which broke streamed replies.) */
    /* Generation captured before the request: if Start Again resets the chat while it is in flight,
       the settled promise belongs to the old conversation and is ignored completely. */
    var gen = chatGen;
    askApi(q, prior, null).then(function (r) {
      if (gen !== chatGen) return;
      var clean = r.reply.replace(/\s*[\u2012\u2013\u2014\u2015]\s*/g, ", ");
      showAfterDots(t, askedAt, function () { return botMessage(clean, FOLLOW_UP, enginesFrom(r.data), "eureka"); }, function () {
        pushHistory("user", q);
        pushHistory("assistant", clean);
      }, gen);
    }, function () {
      if (gen !== chatGen) return;
      showAfterDots(t, askedAt, function () { return botMessage("Thank you for your question. I can help you with DALI One, pricing, our products, an Albert Einstein quote or support. Choose an option below, or email our support team at **" + SUPPORT + "**.", MAIN, null, "thinking"); }, function () {
        pushHistory("user", q);
      }, gen);
    });
  }

  /* Keeps the dots visible for at least the thinking beat, then swaps in the reply and reveals it word by word. */
  function showAfterDots(t, askedAt, build, record, gen) {
    if (typeof gen === "number" && gen !== chatGen) return;
    var wait = Math.max(0, THINK_MS - (Date.now() - askedAt));
    later(function () {
      if (typeof gen === "number" && gen !== chatGen) return;
      var stick = nearBottom();
      if (t.parentNode) t.parentNode.removeChild(t);
      var m = build();
      if (record) record();
      if (stick) scrollTo(m);
      revealWords(m, function () { setBusy(false); });
    }, wait);
  }

  function newChat() {
    cancelReveals();
    setBusy(false);
    stopListening();
    history = [];
    greeted = false;
    while (log.firstChild) log.removeChild(log.firstChild);
    greeting();
    log.scrollTop = 0;
    input.focus();
  }

  function hideBubble(remember) {
    if (bubble) bubble.hidden = true;
    if (remember) { try { sessionStorage.setItem(BUBBLE_KEY, "1"); } catch (e) {} }
  }

  function open() {
    build();
    hideBubble(true);
    panel.hidden = false;
    root.classList.add("dhc-open");
    launch.setAttribute("aria-expanded", "true");
    launch.setAttribute("aria-label", "Close Ask Albie");
    greeting();
    setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
  }

  function close() {
    if (!panel || panel.hidden) return;
    stopListening();
    panel.hidden = true;
    root.classList.remove("dhc-open");
    launch.setAttribute("aria-expanded", "false");
    launch.setAttribute("aria-label", "Open Ask Albie");
    launch.focus();
  }

  function build() {
    if (built) return;
    built = true;
    panel = el("div", "dhc-panel", { id: "dhc-panel", role: "dialog", "aria-modal": "false", "aria-labelledby": "dhc-title" });
    panel.hidden = true;

    var head = el("div", "dhc-head");
    var av = el("div", "dhc-avatar", { "aria-hidden": "true" });
    av.appendChild(albieImg("dhc-avatar-img", 44, true));
    av.appendChild(el("span", "dhc-online", { "aria-hidden": "true" }));
    var ht = el("div", "dhc-head-text");
    var title = el("p", "dhc-title", { id: "dhc-title" });
    title.textContent = "Ask Albie";
    var sub = el("p", "dhc-sub");
    daliText(sub, "DALI AI Systems guide");
    ht.appendChild(title); ht.appendChild(sub);
    var reset = el("button", "dhc-icon-btn dhc-reset", { type: "button", "aria-label": "Start Again", title: "Start Again" });
    reset.appendChild(svgIcon(["M3 12a9 9 0 1 0 3-6.7", "M3 4v5h5"]));
    reset.addEventListener("click", newChat);
    var x = el("button", "dhc-icon-btn dhc-x", { type: "button", "aria-label": "Close Ask Albie" });
    x.appendChild(svgIcon(["M6 6l12 12", "M18 6L6 18"]));
    x.addEventListener("click", close);
    head.appendChild(av); head.appendChild(ht); head.appendChild(reset); head.appendChild(x);

    log = el("div", "dhc-log", { role: "log", "aria-live": "polite", "aria-relevant": "additions", tabindex: "0", "aria-label": "Conversation with Albie" });

    var ask = el("form", "dhc-ask", { autocomplete: "off" });
    input = el("input", "", { type: "text", id: "dhc-input", maxlength: "1000", autocomplete: "off", placeholder: "Type a message for Albie", "aria-label": "Type a message for Albie" });
    send = el("button", "dhc-send", { type: "submit", "aria-label": "Send" });
    send.appendChild(svgIcon(["M22 2L11 13", "M22 2l-7 20-4-9-9-4 20-7z"]));
    ask.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) { input.focus(); return; }
      if (busy) return;
      input.value = "";
      submit(q);
    });
    ask.appendChild(input); ask.appendChild(send);

    var note = el("p", "dhc-note");
    note.textContent = "Albie guides you around DALI AI Systems. Messages you type may be sent to DALI One to reply.";

    panel.appendChild(head); panel.appendChild(log); panel.appendChild(ask); panel.appendChild(note);
    root.appendChild(panel);

    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(panel.querySelectorAll("button:not([disabled]), a[href], input, [tabindex='0']"), function (n) { return n.offsetParent !== null && n.tabIndex !== -1; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function mount() {
    if (document.querySelector(".dhc-root")) return;
    root = el("div", "dhc-root");

    bubble = el("div", "dhc-bubble");
    var bo = el("button", "dhc-bubble-open", { type: "button" });
    bo.textContent = "Hi, I'm Albie. Need a hand?";
    bo.addEventListener("click", open);
    var bx = el("button", "dhc-bubble-x", { type: "button", "aria-label": "Dismiss Albie's greeting" });
    bx.textContent = "\u00d7";
    bx.addEventListener("click", function () { hideBubble(true); launch.focus(); });
    bubble.appendChild(bo); bubble.appendChild(bx);
    var seen = false;
    try { seen = sessionStorage.getItem(BUBBLE_KEY) === "1"; } catch (e) {}
    bubble.hidden = seen;

    launch = el("button", "dhc-launch", { type: "button", "aria-expanded": "false", "aria-controls": "dhc-panel", "aria-label": "Open Ask Albie" });
    var pill = el("span", "dhc-launch-pill", { "aria-hidden": "true" });
    pill.textContent = "Ask Albie";
    var orb = el("span", "dhc-launch-orb", { "aria-hidden": "true" });
    orb.appendChild(el("span", "dhc-halo"));
    orb.appendChild(albieImg("dhc-launch-chat", 60, true));
    orb.appendChild(el("span", "dhc-online dhc-launch-online"));
    var closeIcon = svgIcon(["M6 6l12 12", "M18 6L6 18"]);
    closeIcon.setAttribute("class", "dhc-launch-close");
    orb.appendChild(closeIcon);
    launch.appendChild(pill);
    launch.appendChild(orb);
    launch.addEventListener("click", function () {
      build();
      if (panel.hidden) open(); else close();
    });

    root.appendChild(bubble);
    root.appendChild(launch);
    document.body.appendChild(root);
  }

  function start() {
    var linkEl = document.createElement("link");
    linkEl.rel = "stylesheet";
    linkEl.href = CSS_HREF;
    linkEl.onload = mount;
    linkEl.onerror = function () {};
    document.head.appendChild(linkEl);
  }

  function idle() {
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2500 });
    else setTimeout(start, 1200);
  }
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle);
})();
