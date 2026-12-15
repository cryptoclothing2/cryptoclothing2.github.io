/* DALI Help Chat: a small scripted help widget for www.dali-ai.co.uk (preview).
   No AI service, no tracking, no cookies. Typed questions are matched in the browser only and are never stored or sent.
   The stylesheet loads once the page is idle, so the page itself is not slowed down. */
(function () {
  "use strict";
  if (window.__daliHelpChat) return;
  window.__daliHelpChat = true;

  var CSS_HREF = "/assets/dali-help-chat.css";
  var SYMBOL = "/assets/dali-symbol-small.svg";
  var TRIAL_URL = "https://pay.dali-ai.co.uk/connect/rooms";
  var ID_URL = "https://id.dali-ai.co.uk/register";
  var SUPPORT = "support@dali-ai.co.uk";
  var BUBBLE_KEY = "daliHelpBubbleSeen";

  function dali(text) {
    // Escapes text and wraps each DALI word in the brand lettering span.
    var span = document.createElement("span");
    span.textContent = text;
    return span.innerHTML.replace(/\bDALI\b/g, '<span class="dhc-dali">DALI</span>');
  }

  var ANSWERS = {
    membership: {
      chip: "What Is DALI Membership?",
      html: "<p>The <b>DALI Membership</b> is one plan that includes DALI PAY, DALI BOOK, DALI INVOICE, DALI INTEL and DALI SuperChat, with one sign in through DALI ID.</p><p>It costs £4.99 a week, £11.99 a month or £99.99 a year, and each plan comes with a 3 Day Free Trial.</p>",
      link: { href: "/pricing/", label: "See The Membership" }
    },
    prices: {
      chip: "Prices",
      html: "<p><b>DALI Membership:</b> £4.99 a week, £11.99 a month or £99.99 a year, each with a 3 Day Free Trial.</p><p><b>On Their Own:</b></p><ul><li>DALI PAY: £3.99 a week</li><li>DALI BOOK: £3.99 a week</li><li>DALI INVOICE: £3.99 a week</li><li>DALI INTEL: £3.99 a week</li><li>SuperChat in the Community Hub: £2.99 a week</li></ul><p>The DALI Community Hub is free.</p>",
      link: { href: "/pricing/", label: "See Pricing" }
    },
    trial: {
      chip: "Free Trial",
      html: "<p>Each DALI Membership plan comes with a <b>3 Day Free Trial</b>. You start it in DALI PAY.</p>",
      link: { href: TRIAL_URL, label: "Start Your 3 Day Free Trial", ext: true }
    },
    id: {
      chip: "Sign In With DALI ID",
      html: "<p>One <b>DALI ID</b> login works across the DALI products, so you sign in once and use it with the DALI Membership.</p>",
      link: { href: ID_URL, label: "Create Your DALI ID", ext: true }
    },
    community: {
      chip: null,
      html: "<p>The <b>DALI Community Hub</b> is free. SuperChat in the Community Hub is £2.99 a week on its own, and it is included in the DALI Membership.</p>",
      link: { href: "/community/", label: "Explore The Community Hub" }
    },
    support: {
      chip: "Contact Support",
      html: "<p>You can reach our support team by email at <b>" + SUPPORT + "</b>.</p>",
      link: { href: "mailto:" + SUPPORT, label: "Email Support" }
    }
  };

  var RULES = [
    ["trial", /\b(trial|free trial|3 day|three day|try before)\b/],
    ["id", /\b(dali id|sign in|signin|log in|login|account|password|one login)\b/],
    ["support", /\b(support|contact|email|e-mail|help me|human|person|speak|talk)\b/],
    ["community", /\b(community|hub|superchat|super chat|lobby)\b/],
    ["prices", /\b(price|prices|pricing|cost|costs|how much|£|pound|pounds|fee|fees|cheap|weekly|monthly|yearly|per day|standalone|on its own|separately)\b/],
    ["membership", /\b(membership|member|plan|plans|package|subscribe|subscription|included|include|includes|what is dali|about dali)\b/]
  ];

  function match(q) {
    var t = " " + q.toLowerCase().replace(/[?!.,]/g, " ").replace(/\s+/g, " ") + " ";
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(t)) return RULES[i][0];
    return null;
  }

  var root, launch, bubble, panel, log, input, built = false, lastFocus = null;

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function botMessage(html, link) {
    var m = el("div", "dhc-msg dhc-bot");
    m.innerHTML = dali(html).replace(/&lt;(\/?)(p|b|ul|li)&gt;/g, "<$1$2>");
    if (link) {
      var a = el("a", "dhc-link", { href: link.href });
      if (link.ext) a.setAttribute("rel", "noopener");
      a.innerHTML = dali(link.label);
      m.appendChild(a);
    }
    log.appendChild(m);
    return m;
  }

  function userMessage(text) {
    var m = el("div", "dhc-msg dhc-user");
    m.textContent = text;
    log.appendChild(m);
  }

  function scrollTo(m) {
    log.scrollTop = Math.max(0, m.offsetTop - log.offsetTop - 8);
  }

  function answer(key, asked) {
    if (asked) userMessage(asked);
    var m;
    if (key && ANSWERS[key]) m = botMessage(ANSWERS[key].html, ANSWERS[key].link);
    else m = botMessage("<p>Sorry, I do not have an answer for that one. Please email our support team at <b>" + SUPPORT + "</b> and they will help.</p>", ANSWERS.support.link);
    scrollTo(asked ? m.previousSibling : m);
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
    launch.setAttribute("aria-label", "Close DALI Help");
    if (!log.childNodes.length) {
      var g = botMessage("<p>Hello, and welcome to <b>DALI AI Systems</b>. How can we help?</p><p>Tap a question below, or type a few words.</p>");
      scrollTo(g);
    }
    setTimeout(function () { (panel.querySelector(".dhc-chip") || panel).focus(); }, 30);
  }

  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    root.classList.remove("dhc-open");
    launch.setAttribute("aria-expanded", "false");
    launch.setAttribute("aria-label", "Open DALI Help. How Can We Help?");
    launch.focus();
  }

  function build() {
    if (built) return;
    built = true;
    panel = el("div", "dhc-panel", { id: "dhc-panel", role: "dialog", "aria-modal": "false", "aria-labelledby": "dhc-title" });
    panel.hidden = true;

    var head = el("div", "dhc-head");
    var av = el("div", "dhc-avatar", { "aria-hidden": "true" });
    av.innerHTML = '<img src="' + SYMBOL + '" alt="" width="28" height="20" decoding="async">';
    var ht = el("div", "dhc-head-text");
    var title = el("p", "dhc-title", { id: "dhc-title" });
    title.innerHTML = '<span class="dhc-dali">DALI</span> Help';
    var sub = el("p", "dhc-sub");
    sub.textContent = "Quick Answers About DALI";
    ht.appendChild(title); ht.appendChild(sub);
    var x = el("button", "dhc-x", { type: "button", "aria-label": "Close DALI Help" });
    x.innerHTML = "&times;";
    x.addEventListener("click", close);
    head.appendChild(av); head.appendChild(ht); head.appendChild(x);

    log = el("div", "dhc-log", { role: "log", "aria-live": "polite", "aria-relevant": "additions", tabindex: "0", "aria-label": "Conversation" });

    var chips = el("div", "dhc-chips", { role: "group", "aria-label": "Quick Questions" });
    Object.keys(ANSWERS).forEach(function (k) {
      if (!ANSWERS[k].chip) return;
      var c = el("button", "dhc-chip", { type: "button" });
      c.innerHTML = dali(ANSWERS[k].chip);
      c.addEventListener("click", function () { answer(k, ANSWERS[k].chip); });
      chips.appendChild(c);
    });

    var ask = el("div", "dhc-ask");
    input = el("input", "", { type: "text", id: "dhc-input", maxlength: "200", autocomplete: "off", placeholder: "Type your question", "aria-label": "Type Your Question" });
    var send = el("button", "dhc-send", { type: "button" });
    send.textContent = "Send";
    function submit() {
      var q = input.value.trim();
      if (!q) { input.focus(); return; }
      input.value = "";
      answer(match(q), q);
    }
    send.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submit(); } });
    ask.appendChild(input); ask.appendChild(send);

    var note = el("p", "dhc-note");
    note.textContent = "Scripted answers only. Nothing you type is saved or sent.";

    panel.appendChild(head); panel.appendChild(log); panel.appendChild(chips); panel.appendChild(ask); panel.appendChild(note);
    root.appendChild(panel);

    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(panel.querySelectorAll("button, a[href], input, [tabindex='0']"), function (n) { return n.offsetParent !== null; });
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
    bx.innerHTML = "&times;";
    bx.addEventListener("click", function () { hideBubble(true); launch.focus(); });
    bubble.appendChild(bo); bubble.appendChild(bx);
    var seen = false;
    try { seen = sessionStorage.getItem(BUBBLE_KEY) === "1"; } catch (e) {}
    bubble.hidden = seen;

    launch = el("button", "dhc-launch", { type: "button", "aria-expanded": "false", "aria-controls": "dhc-panel", "aria-label": "Open DALI Help. How Can We Help?" });
    launch.innerHTML = '<img class="dhc-launch-chat" src="' + SYMBOL + '" alt="" width="38" height="27" decoding="async"><svg class="dhc-launch-close" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
    launch.addEventListener("click", function () {
      build();
      if (panel.hidden) open(); else close();
    });

    root.appendChild(bubble);
    root.appendChild(launch);
    document.body.appendChild(root);
  }

  function start() {
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = CSS_HREF;
    link.onload = mount;
    link.onerror = function () {};
    document.head.appendChild(link);
  }

  function idle() {
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2500 });
    else setTimeout(start, 1200);
  }
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle);
})();
