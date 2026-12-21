/* DALI Super AI Concierge Widget for www.dali-ai.co.uk (preview).
   Answers come from DALI Super AI (OpenAI, xAI Grok and Google Gemini) through POST /api/widget/chat.
   If that service cannot answer, the widget shows built in DALI AI Systems guide answers instead, so visitors never see an error.
   Conversation history is kept in the page only (last 10 turns) and is not stored. The stylesheet loads once the page is idle. */
(function () {
  "use strict";
  if (window.__daliHelpChat) return;
  window.__daliHelpChat = true;

  /* ---- Settings: change the key here in one place ---- */
  var API_URL = "https://dali-super-ai.fly.dev/api/widget/chat";
  var WIDGET_KEY = "dali_wk_www_concierge_2026";
  var MODE_CONSENSUS = "CONSENSUS";
  var MODE_SMART = "SMART";
  var HISTORY_MAX = 10;
  var TIMEOUT_MS = 45000;

  var CSS_HREF = "/assets/dali-help-chat.css";
  var SYMBOL = "/assets/dali-symbol-small.svg";
  var SUPPORT = "support@dali-ai.co.uk";
  var BUBBLE_KEY = "daliHelpBubbleSeen";

  var STARTERS = [
    { label: "Compare DALI Plans", prompt: "Compare DALI Plans" },
    { label: "Explore DALI CHAT", prompt: "Explore DALI CHAT" },
    { label: "Payments & Bookings", prompt: "Payments & Bookings" },
    { label: "Custom Business AI", prompt: "Custom Business AI" }
  ];

  /* ---- Built in guide answers (used when the DALI Super AI service cannot answer) ---- */
  var GUIDE = {
    plans: "**DALI Membership** brings the DALI products together in one plan.\n\n- **Weekly:** £5.99 a week\n- **Monthly:** £13.99 a month\n- **Yearly:** £99.99 a year\n\nEach plan starts with a 3 Day Free Trial. Each product can also be bought on its own, and the DALI Community Hub is free.\n\nSee pricing: https://www.dali-ai.co.uk/pricing/",
    chat: "**DALI CHAT** offers warm, private AI companions in three collections: **Original**, **Anime** and **Christmas**, with natural voices. It is **completely free to use**, and there is no charge on DALI CHAT across all three collections and companions. Businesses can ask us to tailor DALI CHAT for their teams, apps or customers.\n\nOpen DALI CHAT: https://chat.dali-ai.co.uk",
    payments: "**DALI PAY** lets UK businesses share payment links and take card payments through Stripe. **DALI BOOK** handles bookings and deposits, and **DALI INVOICE** creates and sends invoices.\n\n- DALI PAY: https://www.dali-ai.co.uk/products/dali-pay/\n- DALI BOOK: https://www.dali-ai.co.uk/products/dali-book/\n- DALI INVOICE: https://www.dali-ai.co.uk/products/dali-invoice/",
    business: "**DALI AI Systems** builds custom AI for businesses. **DALI Super AI** brings OpenAI, xAI Grok and Google Gemini together, and we can tailor AI assistants, chat and automation for your teams, apps or customer experience.\n\nTell us what you need: https://www.dali-ai.co.uk/contact/",
    superai: "**DALI Super AI** is our flagship multi-model AI. It brings OpenAI, xAI Grok and Google Gemini together. With **Dali Consensus** the models collaborate on one answer, and with **Smart Route** your question goes to the model best suited to it. Businesses can add DALI Super AI to their own websites with a chat widget.\n\nLearn more: https://dali-super-ai.fly.dev",
    intel: "**DALI INTEL** helps UK businesses find and follow public sector opportunities and tenders, with clear summaries to support better decisions.\n\nExplore DALI INTEL: https://www.dali-ai.co.uk/products/dali-intel/",
    connect: "**DALI CONNECT** is the DALI messaging space for conversations with the DALI team and community.\n\nExplore DALI CONNECT: https://www.dali-ai.co.uk/products/dali-connect/",
    signin: "**DALI Super AI** is our flagship multi-model AI, bringing OpenAI, xAI Grok and Google Gemini together. Sign in simply with Google, Microsoft/Outlook, Facebook or Email.\n\n- Sign in: https://dali-super-ai.fly.dev/login\n- Create a free Dali Access account: https://dali-super-ai.fly.dev/register",
    community: "The **DALI Community Hub** is free to join. SuperChat in the Community Hub is £1.99 a week on its own, and it is included in the DALI Membership.\n\nExplore the Community Hub: https://www.dali-ai.co.uk/community/",
    trial: "Each DALI plan starts with a **3 Day Free Trial**. You can start it from the pricing page.\n\nSee pricing: https://www.dali-ai.co.uk/pricing/",
    support: "You can reach our support team by email at **" + SUPPORT + "**. We are happy to help."
  };
  var GUIDE_RULES = [
    ["trial", /\b(trial|3 day|three day|try before)\b/],
    ["support", /\b(support|contact|email|e-mail|human|person|speak to|talk to someone)\b/],
    ["superai", /\b(super ai|consensus|smart route|multi-model|multimodel|widget|grok|gemini|openai|models)\b/],
    ["chat", /\b(dali chat|chat|companion|companions|anime|christmas|santa|original collection)\b/],
    ["payments", /\b(payment|payments|pay|paid|booking|bookings|book|invoice|invoices|deposit|stripe)\b/],
    ["intel", /\b(intel|tender|tenders|contract|contracts|procurement)\b/],
    ["connect", /\b(connect)\b/],
    ["signin", /\b(sign in|sign up|log in|login|account|register)\b/],
    ["community", /\b(community|hub|superchat)\b/],
    ["business", /\b(business|businesses|custom|bespoke|integrate|integration|company|enterprise)\b/],
    ["plans", /\b(plan|plans|price|prices|pricing|cost|costs|how much|membership|compare|£|subscribe)\b/]
  ];
  var STARTER_GUIDE = { "Compare DALI Plans": "plans", "Explore DALI CHAT": "chat", "Payments & Bookings": "payments", "Custom Business AI": "business" };

  function guideFor(q) {
    if (STARTER_GUIDE[q]) return GUIDE[STARTER_GUIDE[q]];
    var t = " " + q.toLowerCase().replace(/[?!.,]/g, " ").replace(/\s+/g, " ") + " ";
    for (var i = 0; i < GUIDE_RULES.length; i++) if (GUIDE_RULES[i][1].test(t)) return GUIDE[GUIDE_RULES[i][0]];
    return "Thank you for your question. I can help with DALI Super AI, DALI CHAT, the DALI plans and pricing, DALI PAY, DALI BOOK, DALI INVOICE, DALI INTEL, DALI CONNECT and the DALI Community Hub. For anything else, please email our support team at **" + SUPPORT + "**.";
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
    var re = new RegExp(INLINE.source, "g"); // own regex per call, since bold recurses into inline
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
    function closePara() { para = null; }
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
    closePara();
  }

  /* ---- Engine attribution ---- */
  function friendlyModel(v) {
    var s = String(v || "").toLowerCase();
    if (!s) return "";
    if (/openai|gpt|^o[134]\b/.test(s)) return "OpenAI";
    if (/xai|grok/.test(s)) return "xAI Grok";
    if (/gemini|google/.test(s)) return "Google Gemini";
    return "";
  }
  function enginesFrom(data, mode) {
    var list = data.modelsUsed || data.models;
    if (!Array.isArray(list)) list = list ? [list] : [];
    if (!list.length && (data.provider || data.model)) list = [data.provider || data.model];
    var names = [];
    list.forEach(function (v) {
      var n = friendlyModel(typeof v === "object" && v ? (v.provider || v.model || v.name) : v);
      if (n && names.indexOf(n) < 0) names.push(n);
    });
    var rm = String(data.routingMode || mode || "").toUpperCase();
    var consensus = rm === MODE_CONSENSUS || (!rm && names.length > 1);
    if (consensus) {
      if (!names.length) names = ["OpenAI", "xAI Grok", "Google Gemini"];
      return { label: "Dali Consensus", names: names, consensus: true };
    }
    return { label: "Smart Route", names: names, consensus: false };
  }

  /* ---- State ---- */
  var root, launch, bubble, panel, log, input, send, chips, modes, built = false;
  var currentMode = MODE_CONSENSUS, history = [], busy = false, greeted = false;

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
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
  function scrollBottom() { log.scrollTop = log.scrollHeight; }

  function userMessage(text) {
    var m = el("div", "dhc-msg dhc-user");
    m.textContent = text;
    log.appendChild(m);
    return m;
  }

  function botShell() {
    var wrap = el("div", "dhc-reply");
    var m = el("div", "dhc-msg dhc-bot");
    wrap.appendChild(m);
    log.appendChild(wrap);
    return { wrap: wrap, body: m };
  }

  function attribution(wrap, info, offline) {
    var row = el("div", "dhc-engines");
    if (offline) {
      var o = el("span", "dhc-pill dhc-pill-offline");
      o.textContent = "Offline Guide";
      row.appendChild(o);
    } else if (info) {
      var lead = el("span", "dhc-pill " + (info.consensus ? "dhc-pill-consensus" : "dhc-pill-smart"));
      lead.textContent = info.label;
      row.appendChild(lead);
      info.names.forEach(function (n) {
        var p = el("span", "dhc-pill dhc-pill-model dhc-m-" + n.toLowerCase().replace(/[^a-z]+/g, "-"));
        p.textContent = n;
        row.appendChild(p);
      });
    }
    if (row.childNodes.length) wrap.appendChild(row);
  }

  function botMessage(text, info, offline) {
    var s = botShell();
    renderMarkdown(s.body, text);
    attribution(s.wrap, info, offline);
    return s.wrap;
  }

  function typing() {
    var s = botShell();
    s.body.classList.add("dhc-typing");
    s.body.setAttribute("aria-label", "DALI Super AI is writing a reply");
    for (var i = 0; i < 3; i++) s.body.appendChild(el("span", "dhc-dot"));
    return s.wrap;
  }

  function greeting() {
    if (greeted) return;
    greeted = true;
    var m = botMessage("Hello, and welcome to **DALI AI Systems**. I am **DALI Super AI**, bringing OpenAI, xAI Grok and Google Gemini together to help you.\n\nChoose a topic below, or ask me anything about DALI.", null, false);
    var row = m.querySelector(".dhc-engines");
    if (row) row.parentNode.removeChild(row);
    return m;
  }

  function updateChips() {
    if (chips) chips.hidden = history.length > 0;
  }

  function pushHistory(role, content) {
    history.push({ role: role, content: String(content).slice(0, 4000) });
    if (history.length > HISTORY_MAX) history = history.slice(history.length - HISTORY_MAX);
  }

  function askApi(message, prior) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    var opts = {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ widgetKey: WIDGET_KEY, message: message, prompt: message, mode: currentMode, history: prior }),
      credentials: "omit"
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(API_URL, opts).then(function (res) {
      if (!res.ok) throw new Error("status " + res.status);
      return res.json();
    }).then(function (data) {
      clearTimeout(timer);
      data = data || {};
      var reply = data.reply || data.answer || data.message || data.text;
      if (typeof reply !== "string" || !reply.trim()) throw new Error("empty reply");
      return { reply: reply.trim(), data: data };
    }, function (err) { clearTimeout(timer); throw err; });
  }

  function submit(text) {
    var q = String(text || "").trim().slice(0, 1000);
    if (!q || busy) return;
    busy = true;
    send.disabled = true;
    var u = userMessage(q);
    scrollTo(u);
    updateChips();
    var prior = history.slice(Math.max(0, history.length - HISTORY_MAX));
    var mode = currentMode;
    var t = typing();
    scrollBottom();
    askApi(q, prior).then(function (r) {
      t.parentNode && t.parentNode.removeChild(t);
      var m = botMessage(r.reply, enginesFrom(r.data, mode), false);
      pushHistory("user", q);
      pushHistory("assistant", r.reply);
      scrollTo(m);
    }, function () {
      t.parentNode && t.parentNode.removeChild(t);
      var g = guideFor(q);
      var m = botMessage(g, null, true);
      pushHistory("user", q);
      pushHistory("assistant", g);
      scrollTo(m);
    }).then(function () {
      busy = false;
      send.disabled = false;
      updateChips();
    });
  }

  function setMode(mode) {
    currentMode = mode === MODE_SMART ? MODE_SMART : MODE_CONSENSUS;
    Array.prototype.forEach.call(modes.querySelectorAll("[data-mode]"), function (b) {
      var on = b.getAttribute("data-mode") === currentMode;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.classList.toggle("is-on", on);
      b.tabIndex = on ? 0 : -1;
    });
  }

  function newChat() {
    history = [];
    greeted = false;
    while (log.firstChild) log.removeChild(log.firstChild);
    greeting();
    updateChips();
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
    launch.setAttribute("aria-label", "Close DALI Super AI Chat");
    greeting();
    updateChips();
    setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
  }

  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    root.classList.remove("dhc-open");
    launch.setAttribute("aria-expanded", "false");
    launch.setAttribute("aria-label", "Open DALI Super AI Chat. How Can We Help?");
    launch.focus();
  }

  function build() {
    if (built) return;
    built = true;
    panel = el("div", "dhc-panel", { id: "dhc-panel", role: "dialog", "aria-modal": "false", "aria-labelledby": "dhc-title" });
    panel.hidden = true;

    var head = el("div", "dhc-head");
    var av = el("div", "dhc-avatar", { "aria-hidden": "true" });
    var img = document.createElement("img");
    img.src = SYMBOL; img.alt = ""; img.width = 28; img.height = 20; img.decoding = "async";
    av.appendChild(img);
    var ht = el("div", "dhc-head-text");
    var title = el("p", "dhc-title", { id: "dhc-title" });
    var d = el("span", "dhc-dali"); d.textContent = "DALI";
    title.appendChild(d); title.appendChild(document.createTextNode(" Super AI"));
    var live = el("span", "dhc-live");
    live.appendChild(el("i", "dhc-live-dot", { "aria-hidden": "true" }));
    live.appendChild(document.createTextNode("LIVE NOW"));
    title.appendChild(live);
    var sub = el("p", "dhc-sub");
    sub.textContent = "OpenAI + xAI Grok + Gemini";
    ht.appendChild(title); ht.appendChild(sub);
    var reset = el("button", "dhc-icon-btn dhc-reset", { type: "button", "aria-label": "New Chat", title: "New Chat" });
    reset.appendChild(svgIcon(["M3 12a9 9 0 1 0 3-6.7", "M3 4v5h5"]));
    reset.addEventListener("click", newChat);
    var x = el("button", "dhc-icon-btn dhc-x", { type: "button", "aria-label": "Close DALI Super AI Chat" });
    x.appendChild(svgIcon(["M6 6l12 12", "M18 6L6 18"]));
    x.addEventListener("click", close);
    head.appendChild(av); head.appendChild(ht); head.appendChild(reset); head.appendChild(x);

    modes = el("div", "dhc-modes", { role: "radiogroup", "aria-label": "Answer Mode" });
    [[MODE_CONSENSUS, "Dali Consensus", "OpenAI + Grok + Gemini"], [MODE_SMART, "Smart Route", "Fast Auto-Route"]].forEach(function (cfg) {
      var b = el("button", "dhc-mode", { type: "button", role: "radio", "data-mode": cfg[0] });
      var n = el("span", "dhc-mode-name"); n.textContent = cfg[1];
      var s = el("span", "dhc-mode-sub"); s.textContent = cfg[2];
      b.appendChild(n); b.appendChild(s);
      b.addEventListener("click", function () { setMode(cfg[0]); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          setMode(currentMode === MODE_CONSENSUS ? MODE_SMART : MODE_CONSENSUS);
          modes.querySelector(".is-on").focus();
        }
      });
      modes.appendChild(b);
    });

    log = el("div", "dhc-log", { role: "log", "aria-live": "polite", "aria-relevant": "additions", tabindex: "0", "aria-label": "Conversation" });

    chips = el("div", "dhc-chips", { role: "group", "aria-label": "Quick Start Questions" });
    STARTERS.forEach(function (st) {
      var c = el("button", "dhc-chip", { type: "button" });
      daliText(c, st.label);
      c.addEventListener("click", function () { submit(st.prompt); });
      chips.appendChild(c);
    });

    var ask = el("form", "dhc-ask", { autocomplete: "off" });
    input = el("input", "", { type: "text", id: "dhc-input", maxlength: "1000", autocomplete: "off", placeholder: "Ask DALI Super AI", "aria-label": "Ask DALI Super AI" });
    send = el("button", "dhc-send", { type: "submit" });
    send.textContent = "Send";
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
    note.textContent = "Powered by DALI Super AI (OpenAI, xAI Grok and Google Gemini). Messages are processed to reply.";

    panel.appendChild(head); panel.appendChild(modes); panel.appendChild(log); panel.appendChild(chips); panel.appendChild(ask); panel.appendChild(note);
    root.appendChild(panel);
    setMode(MODE_CONSENSUS);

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
    bo.textContent = "How Can We Help?";
    bo.addEventListener("click", open);
    var bx = el("button", "dhc-bubble-x", { type: "button", "aria-label": "Dismiss The Help Message" });
    bx.textContent = "\u00d7";
    bx.addEventListener("click", function () { hideBubble(true); launch.focus(); });
    bubble.appendChild(bo); bubble.appendChild(bx);
    var seen = false;
    try { seen = sessionStorage.getItem(BUBBLE_KEY) === "1"; } catch (e) {}
    bubble.hidden = seen;

    launch = el("button", "dhc-launch", { type: "button", "aria-expanded": "false", "aria-controls": "dhc-panel", "aria-label": "Open DALI Super AI Chat. How Can We Help?" });
    launch.appendChild(el("span", "dhc-halo", { "aria-hidden": "true" }));
    var li = document.createElement("img");
    li.className = "dhc-launch-chat"; li.src = SYMBOL; li.alt = ""; li.width = 38; li.height = 27; li.decoding = "async";
    launch.appendChild(li);
    var closeIcon = svgIcon(["M6 6l12 12M18 6L6 18"]);
    closeIcon.setAttribute("class", "dhc-launch-close");
    launch.appendChild(closeIcon);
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
