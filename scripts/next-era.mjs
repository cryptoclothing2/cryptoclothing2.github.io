#!/usr/bin/env node
// DALI Next Era preview generator (29 Dec 2026).
// Renders the Next Era homepage, Business Tools directory, generation pages and 404 from
// data/generations.json, and applies the shared Next Era header and footer to every page.
// Usage: node scripts/next-era.mjs
// Pages managed by scripts/build.mjs are mirrored into scripts/live-pages/ so the build keeps them.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data/generations.json"), "utf8"));
const gens = [...data.generations];
const tools = data.businessTools;
const SITE = "https://www.dali-ai.co.uk";
const SYMBOL = "/assets/dali-symbol.svg?v=2026-12-06";
const OG = "/assets/og/dali-next-era-20261229.jpg";
const OG_ALT = "DALI AI Systems. Premium AI. Your way. The official DALI D surrounded by streams of coloured light.";
const CSS_TAG = '<link rel="stylesheet" href="/assets/next-era.css?v=5">';
const JS_TAG = '<script src="/assets/next-era.js?v=5" defer></script>';
const SOURCE = "/workspace/dali-next-era/backup/base-source";

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const D = (word) => '<span class="dali-mark">DALI</span>' + (word ? " " + word : "");
const written = [];
function write(rel, content) {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  written.push(rel);
  const snap = join(root, "scripts/live-pages", rel);
  if (existsSync(snap)) writeFileSync(snap, content);
}
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const statusPill = (g) => '<span class="ne-status ' + (g.status === "live" ? "ne-status-live" : "ne-status-dev") + '">' + esc(g.statusLabel) + "</span>";
const genById = Object.fromEntries(gens.map((g) => [g.id, g]));
const shortName = (t) => D(t.mark.charAt(0) + t.mark.slice(1).toLowerCase());

/* ---------- shared chrome ---------- */
const NAV = [
  ...gens.map((g) => ({ html: D(g.number) + (g.status !== "live" ? '<span class="ne-dot" aria-hidden="true"></span><span class="sr-only">, In Development</span>' : ""), href: g.page })),
  { html: "Explore", href: "/#capabilities" },
  { html: "Business Tools", href: "/business-tools/" },
  { html: "About", href: "/company/" }
];

function header(path) {
  const cur = (href) => (href === path ? ' aria-current="page"' : "");
  const desk = NAV.map((n) => '<li><a href="' + n.href + '"' + cur(n.href) + ">" + n.html + "</a></li>").join("");
  const genItems = gens.map((g) => '<li><a class="ne-menu-gen" href="' + g.page + '"' + cur(g.page) + '><span><span>' + D(g.number) + '</span><span class="ne-menu-sub">' + esc(g.role) + "</span></span>" + statusPill(g) + "</a></li>").join("");
  return '<header class="site-header ne-header">\n' +
    '    <div class="wrap header-inner ne-header-inner">\n' +
    '      <a class="brand" href="/" aria-label="DALI AI Systems home"><img class="logo-mark" src="' + SYMBOL + '" width="45" height="30" alt="" aria-hidden="true"><span class="brand-text"><span class="dali-mark">DALI</span> <span>AI SYSTEMS</span></span></a>\n' +
    '      <nav class="nav ne-nav" aria-label="Main">\n' +
    '        <ul class="nav-list ne-nav-list">' + desk + "</ul>\n" +
    "      </nav>\n" +
    '      <div class="header-actions">\n' +
    '        <a class="btn btn-primary btn-sm header-cta ne-signin" href="https://one.dali-ai.co.uk/login" rel="noopener"><span>Sign In</span></a>\n' +
    '        <details class="menu ne-menu">\n' +
    '          <summary aria-label="Open menu"><span class="menu-bars" aria-hidden="true"></span><span class="menu-label">Menu</span></summary>\n' +
    '          <div class="menu-panel ne-menu-panel">\n' +
    '            <p class="ne-menu-group">' + D("Intelligence") + "</p><ul>" + genItems + "</ul>\n" +
    '            <p class="ne-menu-group">Explore</p><ul><li><a href="/#capabilities">What DALI can do</a></li><li><a href="/#compare">Compare DALI One, Two and Three</a></li><li><a href="/business-tools/"' + cur("/business-tools/") + '>Business Tools</a></li><li><a href="/community/"' + cur("/community/") + ">Community and free " + D("Chat") + "</a></li></ul>\n" +
    '            <p class="ne-menu-group">Company</p><ul><li><a href="/pricing/"' + cur("/pricing/") + '>Pricing</a></li><li><a href="/company/"' + cur("/company/") + '>About</a></li><li><a href="/company/#c-h">Support and contact</a></li></ul>\n' +
    '            <a class="btn btn-primary btn-block" href="https://one.dali-ai.co.uk/" rel="noopener"><span>Experience ' + D("One") + "</span></a>\n" +
    "          </div>\n" +
    "        </details>\n" +
    "      </div>\n" +
    "    </div>\n" +
    "  </header>";
}

function footer() {
  const genLis = gens.map((g) => '<li><a href="' + g.page + '">' + D(g.number) + "</a> " + statusPill(g) + "</li>").join("");
  const toolLis = tools.filter((t) => ["DALI Pay", "DALI Book", "DALI Invoice", "DALI Intel", "DALI Connect"].includes(t.name))
    .map((t) => '<li><a href="' + t.href + '">' + shortName(t) + "</a></li>").join("");
  return '<footer class="site-footer ne-footer">\n' +
    '    <div class="footer-glow" aria-hidden="true"></div>\n' +
    '    <div class="wrap footer-top">\n' +
    '      <div class="footer-brand">\n' +
    '        <a class="brand" href="/"><img class="logo-mark" src="' + SYMBOL + '" width="45" height="30" alt="" aria-hidden="true"><span class="brand-text"><span class="dali-mark">DALI</span> <span>AI SYSTEMS</span></span></a>\n' +
    '        <p class="ne-foot-tag">Premium AI. Your way.</p>\n' +
    "        <p>An independent AI technology company. Born and bred in Oxford. Built for the world.</p>\n" +
    '        <p><a href="mailto:Support@dali-ai.co.uk">Support@dali-ai.co.uk</a></p>\n' +
    '        <div class="actions footer-actions"><a class="btn btn-primary btn-sm" href="https://one.dali-ai.co.uk/" rel="noopener"><span>Experience ' + D("One") + "</span></a></div>\n" +
    "      </div>\n" +
    '      <div class="footer-cols">\n' +
    '        <div>\n          <h2 class="footer-h">' + D("Intelligence") + '</h2>\n          <ul class="footer-list footer-products">' + genLis + "</ul>\n        </div>\n" +
    '        <div>\n          <h2 class="footer-h">Business Tools</h2>\n          <ul class="footer-list"><li><a href="/business-tools/">All Business Tools</a></li>' + toolLis + "</ul>\n        </div>\n" +
    '        <div>\n          <h2 class="footer-h">Community</h2>\n          <ul class="footer-list"><li><a href="/community/">' + D("Community") + '</a></li><li><a href="https://chat.dali-ai.co.uk/" rel="noopener">' + D("Chat") + ' <span class="ne-status ne-status-live">Free</span></a></li></ul>\n        </div>\n' +
    '        <div>\n          <h2 class="footer-h">Company</h2>\n          <ul class="footer-list">\n            <li><a href="/company/">About And Legal</a></li>\n            <li><a href="/pricing/">Pricing</a></li>\n            <li><a href="/products/">All Products</a></li>\n            <li><a href="/#roadmap">Direction</a></li>\n            <li><a href="/#partnerships">Partnerships And Investment</a></li>\n            <li><a href="/company/#c-h">Support and contact</a></li>\n            <li><a href="https://pay.dali-ai.co.uk/privacy" rel="noopener">' + D("PAY") + ' Privacy</a></li>\n            <li><a href="https://app.dali-ai.co.uk/privacy" rel="noopener">' + D("Intel") + ' Privacy</a></li>\n            <li><a href="https://app.dali-ai.co.uk/terms" rel="noopener">' + D("Intel") + " Terms</a></li>\n          </ul>\n        </div>\n" +
    "      </div>\n" +
    "    </div>\n" +
    '    <div class="wrap footer-legal">\n' +
    "      <p><strong>&copy; 2026 <span class=\"dali-mark\">DALI</span> AI Systems Ltd.</strong> <span class=\"dali-mark\">DALI</span> AI Systems Ltd is a company based in Oxford, UK. Registered with the Information Commissioner's Office, registration number C2087435.</p>\n" +
    "      <p><span class=\"dali-mark\">DALI</span> PAY is not a bank and does not hold customer funds. Card payments are processed by Stripe.</p>\n" +
    "      <p>Third party names are used for identification only; no partnership or endorsement is implied.</p>\n" +
    "    </div>\n" +
    "  </footer>";
}

function applyChrome(html, path) {
  let out = html;
  const a = out.indexOf('<nav class="eco-bar"');
  const hStart = out.indexOf('<header class="site-header');
  const hEnd = out.indexOf("</header>");
  if (hEnd < 0 || hStart < 0) return out;
  const start = a >= 0 && a < hStart ? a : hStart;
  out = out.slice(0, start) + header(path) + out.slice(hEnd + "</header>".length);
  const f = out.indexOf('<footer class="site-footer"');
  const fEnd = out.indexOf("</footer>");
  if (f >= 0 && fEnd > f) out = out.slice(0, f) + footer() + out.slice(fEnd + "</footer>".length);
  if (!out.includes("/assets/next-era.css")) out = out.replace("</head>", CSS_TAG + "\n</head>");
  if (!out.includes("/assets/next-era.js")) out = out.replace("</body>", JS_TAG + "\n</body>");
  return out;
}

function setMeta(html, { title, description, ogTitle }) {
  let out = html;
  if (title) out = out.replace(/<title>[\s\S]*?<\/title>/, "<title>" + esc(title) + "</title>");
  const set = (attr, key, val) => {
    const re = new RegExp('<meta ' + attr + '="' + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '" content="[^"]*">');
    if (re.test(out)) out = out.replace(re, '<meta ' + attr + '="' + key + '" content="' + esc(val) + '">');
  };
  if (description) { set("name", "description", description); set("property", "og:description", description); set("name", "twitter:description", description); }
  const ot = ogTitle || title;
  if (ot) { set("property", "og:title", ot); set("name", "twitter:title", ot); }
  out = out.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(">)/g, "$1" + SITE + OG + "$2");
  out = out.replace(/(<meta property="og:image:type" content=")[^"]*(">)/g, "$1image/jpeg$2");
  out = out.replace(/(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*(">)/g, "$1" + esc(OG_ALT) + "$2");
  return out;
}

/* ---------- centrepiece ---------- */
const STREAMS = [
  [-160, "#10B981"],
  [-100, "#1F4BFF"],
  [-40, "#22B8E6"],
  [20, "#E08A2B"],
  [80, "#7C5CFF"],
  [140, "#FF4FA3"]
];

/* ---------- labels on the moving artwork (29 Dec 2026) ---------- */
const LABELS = {
  one: [
    ["OpenAI", 27, 23, 16, 9, "#8C3A66"],
    ["Grok", 50, 33, 50, 8, "#176E78"],
    ["Gemini", 68, 43, 84, 28, "#8A5614"]
  ],
  two: [
    ["OpenAI", 28, 18, 13, 7, "#4AD4FF"],
    ["Grok", 70, 16, 87, 7, "#8EAEFF"],
    ["Perplexity", 16, 38, 12, 30, "#6DFFB4"],
    ["Gemini", 80, 40, 90, 30, "#FFC56B"],
    ["DeepSeek", 28, 72, 16, 91, "#C9A8FF"],
    ["Claude", 68, 76, 64, 91, "#6EF0FF"]
  ],
};
function labels(id) {
  const items = LABELS[id] || [];
  if (!items.length) return "";
  const buttons = items.map((it, i) => '<button type="button" class="ne-lab ne-lab-' + id + '-' + i + '" data-ax="' + it[1] + '" data-ay="' + it[2] + '" data-lx="' + it[3] + '" data-ly="' + it[4] + '" data-ink="' + it[5] + '" aria-pressed="false">' + it[0] + "</button>").join("");
  return '<div class="ne-labs ne-labs-' + id + '"><svg class="ne-labs-svg" aria-hidden="true" focusable="false"></svg>' + buttons + "</div>";
}

function stage() {
  const streams = STREAMS.map(([a, c]) => '<i class="ne-stream" data-angle="' + a + '" data-colour="' + c + '"></i>').join("");
  return '<div class="ne-stage ne-stage-art" data-living="hero"><img class="ne-stage-art-img" src="/assets/art/hero-confluence-900.webp" srcset="/assets/art/hero-confluence-520.webp 520w, /assets/art/hero-confluence-900.webp 900w" sizes="(max-width: 979px) 70vw, 560px" width="900" height="900" alt="" decoding="async" fetchpriority="high">' + labels("hero") + '<div class="ne-core"><img src="' + SYMBOL + '" width="120" height="80" alt="" decoding="async"></div></div>';
}

/* ---------- flagship visuals: bespoke illustrations (29 Dec 2026), with the official DALI D composited on top ---------- */
const ART_D = {
  one: ["50%", "50%"],
  two: ["50%", "47%"],
  three: ["84%", "80%"]
};
function visual(g) {
  if (g.id === "one") return "<div class=\"ne-visual ne-visual-one ne-art ne-prism-art\" data-living=\"one-prism\" role=\"img\" aria-label=\"Three streams of cobalt, magenta and gold light flowing into a radiant crystal core holding the official DALI D emblem\">\n  <img class=\"ne-art-img\" src=\"/assets/art/one-prism-1100.webp\" srcset=\"/assets/art/one-prism-640.webp 640w, /assets/art/one-prism-1100.webp 1100w\" sizes=\"(max-width: 899px) 92vw, 600px\" width=\"1100\" height=\"825\" alt=\"\" loading=\"lazy\" decoding=\"async\">\n  <span class=\"ne-art-d ne-art-d-prism\" aria-hidden=\"true\"><img src=\"/assets/dali-symbol.svg?v=2026-12-06\" width=\"64\" height=\"43\" alt=\"\" loading=\"lazy\" decoding=\"async\"></span>\n</div>";
  const pos = ART_D[g.id] || ["50%", "50%"];
  return '<div class="ne-visual ne-visual-' + g.id + ' ne-art" data-living="' + g.id + '">' +
    '<img class="ne-art-img" src="/assets/art/' + g.id + '-1100.webp" srcset="/assets/art/' + g.id + '-640.webp 640w, /assets/art/' + g.id + '-1100.webp 1100w" sizes="(max-width: 899px) 92vw, 600px" width="1100" height="825" alt="" loading="lazy" decoding="async">' +
    '<video class="ne-art-video" muted loop playsinline preload="none" poster="/assets/art/' + g.id + '-1100.webp" data-src="/assets/art/' + g.id + '-living.mp4" aria-hidden="true"></video>' +
    labels(g.id) +
    '<span class="ne-art-d ne-art-d-' + g.id + '"><img src="' + SYMBOL + '" width="64" height="43" alt="" loading="lazy" decoding="async"></span>' +
    "</div>";
}

function flagCard(g, i) {
  const dark = g.theme !== "light";
  const btn = g.status === "live" ? "ne-btn-primary" : "ne-btn-ghost";
  const copy = g.cardSummary || g.summary;
  return '<article class="ne-flag ne-show ne-flag-' + g.id + (dark ? " ne-panel-dark" : "") + (i % 2 ? " ne-show-flip" : "") + '" aria-labelledby="ne-flag-' + g.id + '">' +
    '<div class="ne-show-copy">' +
    '<div class="ne-flag-top"><span class="ne-gen">Generation ' + esc(g.number) + "</span>" + statusPill(g) + "</div>" +
    '<h3 class="ne-flag-name" id="ne-flag-' + g.id + '">' + D(g.number) + "</h3>" +
    '<p class="ne-role">' + esc(g.role) + "</p>" +
    '<p class="ne-flag-sum">' + esc(copy) + "</p>" +
    '<ul class="ne-engines" aria-label="AI engines">' + g.engines.map((e) => "<li>" + esc(e) + "</li>").join("") + "</ul>" +
    '<div class="ne-flag-actions">' + (g.app ? ["<a class=\"ne-btn ", btn, "\" href=\"", g.app, "\" rel=\"noopener\"><span>", esc(g.ctaLabel), "</span>", ARROW, "</a>"].join('') : '') + '<a class="ne-link" href="' + g.page + '">About ' + D(g.number) + ARROW + "</a></div>" +
    "</div>" +
    '<div class="ne-show-art">' + visual(g) + "</div>" +
    "</article>";
}

function comparison() {
  const rows = [
    ["Best for", (g) => g.bestFor],
    ["AI engines", (g) => g.compare.engines],
    ["Image creation", (g) => g.compare.images],
    ["Video creation", (g) => g.compare.video],
    ["Choosing an engine", (g) => g.compare.choose],
    ["Status", (g) => g.statusLabel]
  ];
  const names = gens.map((g) => D(g.number));
  const list = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names.join("");
  const head = '<thead><tr><th scope="col"><span class="sr-only">Feature</span></th>' + gens.map((g) => '<th scope="col" class="ne-col-' + g.id + '">' + D(g.number) + "</th>").join("") + "</tr></thead>";
  const body = rows.map(([label, fn]) => '<tr><th scope="row">' + label + "</th>" + gens.map((g) => '<td class="ne-col-' + g.id + '" data-gen="' + esc(g.name) + '">' + esc(fn(g)) + "</td>").join("") + "</tr>").join("");
  return '<details class="ne-compare" id="compare"><summary><span>Compare ' + list + '</span><span class="ne-compare-icon" aria-hidden="true">' + PLUS + '</span></summary><div class="ne-compare-body"><table class="ne-table">' + head + "<tbody>" + body + "</tbody></table></div></details>";
}

/* ---------- capabilities ---------- */
const CAPS = [
  { id: "chat", tab: "AI Conversations", title: "Ask anything, in plain English", text: "Talk to DALI as you would a knowledgeable assistant. Ask questions, draft messages, plan and think things through.", where: ["one", "two"], cta: ["Try it free below", "#try-dali-one"], ex: '<p class="ne-example-label">Example</p><p class="ne-bubble ne-bubble-q">Draft a warm follow-up email to a client.</p><p class="ne-bubble ne-bubble-a">Hello Sarah, thank you again for your time last week. I wanted to follow up on the proposal and see if you had any questions...</p>' },
  { id: "multi", tab: "Multi-Model Answers", title: "Several engines, one considered answer", text: "Smart Route sends each request to the engine best suited to it. Dali Consensus brings the engines together for one considered answer. You can also choose an engine yourself.", where: ["one", "two"], cta: ["See how DALI One works", "/products/dali-one/"], ex: '<p class="ne-example-label">How it works</p><div class="ne-route"><div class="ne-route-row"><b>Your request</b></div><div class="ne-route-arrow" aria-hidden="true">&darr;</div><div class="ne-route-row"><b>Smart Route</b>&nbsp;picks the best suited engine</div><div class="ne-route-arrow" aria-hidden="true">&darr;</div><div class="ne-route-row"><b>Dali Consensus</b>&nbsp;combines the engines when you ask for it</div></div>' },
  { id: "research", tab: "Research", title: "Research briefs and cited sources", text: "DALI One writes structured research briefs with summaries, caveats and follow-up questions. DALI Two adds Perplexity Sonar for web research with cited sources.", where: ["one", "two"], cta: ["About DALI One", "/products/dali-one/"], ex: '<p class="ne-example-label">Example brief</p><div class="ne-doc"><div class="ne-doc-line h"></div><div class="ne-doc-line"></div><div class="ne-doc-line s"></div><div class="ne-doc-line h"></div><div class="ne-doc-line"></div><div class="ne-doc-line s"></div></div>' },
  { id: "images", tab: "Image Creation", title: "Turn a description into an image", text: "Describe a scene and DALI creates the image. DALI Three adds a dedicated image studio with GPT Image 2 and Grok Imagine Image.", where: ["one", "three"], cta: ["Try the image generator below", "#try-dali-one"], ex: '<p class="ne-example-label">Illustrative</p><div class="ne-frames"><div class="ne-frame ne-frame-1"><span>Product</span></div><div class="ne-frame ne-frame-2"><span>Landscape</span></div><div class="ne-frame ne-frame-3"><span>Poster</span></div></div>' },
  { id: "video", tab: "Video Creation", title: "Make short videos with AI", text: "DALI Three turns text or an image into a short video with sound, using Grok Imagine Video, with camera moves and a choice of formats.", where: ["three"], cta: ["About DALI Three", "/products/dali-three/"], ex: '<p class="ne-example-label">Illustrative</p><div class="ne-frames"><div class="ne-frame ne-frame-2"><span>16:9</span></div><div class="ne-frame ne-frame-3"><span>9:16</span></div><div class="ne-frame ne-frame-1"><span>1:1</span></div></div>' },
  { id: "docs", tab: "Documents", title: "Ask questions about your files", text: "Upload a PDF, TXT, MD, CSV or JSON file and ask questions about it, such as summarising the key clauses in a contract.", where: ["one", "two"], cta: ["About DALI One", "/products/dali-one/"], ex: '<p class="ne-example-label">Example</p><div class="ne-doc"><div class="ne-doc-file">supplier-contract.pdf</div><p class="ne-bubble ne-bubble-q">Summarise the key clauses to review.</p><div class="ne-doc-line"></div><div class="ne-doc-line s"></div></div>' },
  { id: "agents", tab: "Custom AI Agents", title: "Build an AI agent for your business", text: "Create your own AI agent with DALI and give it your business knowledge, so it can answer in your voice.", where: ["one"], cta: ["Open DALI One", "https://one.dali-ai.co.uk/"], ex: '<p class="ne-example-label">Example</p><div class="ne-agent"><div><b>Agent</b>Bakery welcome assistant</div><div><b>Knows about</b>Opening hours, menu and allergens</div><div><b>Answers</b>Customer questions in your tone</div></div>' },
  { id: "companion", tab: "Friendly Companion", title: "A free AI friend to chat with", text: "DALI Chat is a free, friendly AI companion with characters, games and voice. It is part of DALI Community.", where: [], cta: ["Open DALI Chat free", "https://chat.dali-ai.co.uk/"], ex: '<p class="ne-example-label">' + "DALI Community" + '</p><div class="ne-agent"><div><b>DALI Chat</b>Free to use</div><div><b>Engines</b>OpenAI, xAI Grok and Google Gemini</div></div>' }
];

function capabilities() {
  const tabs = CAPS.map((c, i) => '<button type="button" class="ne-tab" role="tab" id="ne-tab-' + c.id + '" aria-controls="ne-panel-' + c.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(c.tab) + "</button>").join("");
  const panels = CAPS.map((c, i) => {
    const where = c.where.map((id) => { const g = genById[id]; return "<li>" + D(g.number) + " " + statusPill(g) + "</li>"; }).join("");
    const ctaExt = /^https?:/.test(c.cta[1]) ? ' rel="noopener"' : "";
    return '<div class="ne-panel" role="tabpanel" id="ne-panel-' + c.id + '" aria-labelledby="ne-tab-' + c.id + '"' + (i === 0 ? "" : " hidden") + '><div><h3>' + esc(c.title) + "</h3><p>" + esc(c.text) + "</p>" + (where ? '<ul class="ne-where" aria-label="Available in">' + where + "</ul>" : "") + '<a class="ne-link" href="' + c.cta[1] + '"' + ctaExt + ">" + esc(c.cta[0]) + ARROW + '</a></div><div class="ne-example">' + c.ex + "</div></div>";
  }).join("");
  return '<div class="ne-cap" data-ne-tabs><div class="ne-tabs" role="tablist" aria-label="DALI capabilities">' + tabs + "</div>" + panels + "</div>";
}


/* ---------- DALI One plans ----------
   Copied from the homepage on main, so prices, price wording and checkout links stay exactly as published. */
function extractPlans(oldHome) {
  const s = oldHome.indexOf('          <div class="dsa-pricing">');
  if (s < 0) throw new Error("DALI One plans block not found");
  const e = oldHome.indexOf("\n          </div>", s);
  if (e < 0) throw new Error("DALI One plans block end not found");
  return oldHome.slice(s, e + "\n          </div>".length).trim();
}
function plansSection(oldHome, heading) {
  return '<section class="ne-section ne-plans" id="dali-one-plans" aria-labelledby="ne-plans-h">\n' +
    '      <div class="wrap">\n' +
    '        <div class="ne-head"><p class="ne-eyebrow">' + D("One") + ' plans</p><h2 class="ne-h2" id="ne-plans-h">' + heading + '</h2><p class="ne-lead">Start free, or choose a plan. Checkout opens on ' + D("One") + '.</p></div>\n' +
    '        <div class="ne-plans-card">' + extractPlans(oldHome) + '</div>\n' +
    '      </div>\n' +
    '    </section>';
}

/* ---------- homepage ---------- */
function extractTrial(oldHome) {
  const s = oldHome.indexOf("    <!-- DALI ONE SHOWCASE: START.");
  const t = oldHome.indexOf("          <!-- TRY DALI ONE: END -->");
  if (s < 0 || t < 0) throw new Error("trial block not found");
  let block = oldHome.slice(s, t + "          <!-- TRY DALI ONE: END -->".length);
  block = block.replace('aria-labelledby="dsa-h"', 'aria-labelledby="dsa-try-h"');
  return block + "\n        </div>\n      </div>\n    </section>\n    <!-- DALI ONE SHOWCASE: END -->\n";
}

function homepage(oldHome) {
  const trial = extractTrial(oldHome);
  const bizLis = tools.filter((t) => t.status === "live" && t.name !== "DALI ID").map((t) => '<li><a href="' + t.href + '"><span class="ne-biz-name"><span>' + shortName(t) + '</span><span class="ne-biz-note">' + esc(t.summary) + "</span></span>" + ARROW + "</a></li>").join("");
  const main = '  <main id="main">\n' +
    '    <section class="ne-hero" aria-labelledby="ne-hero-h">\n' +
    '      <div class="wrap ne-hero-grid">\n' +
    '        <div class="ne-hero-copy">\n' +
    '          <h1 class="ne-h1" id="ne-hero-h">Premium AI. <span class="ne-h1-accent">Your way.</span></h1>\n' +
    '          <p class="ne-hero-lead">Discover a new generation of intelligence. Powerful AI technologies, intelligently brought together to help you think, create, discover and achieve more.</p>\n' +
    '          <div class="ne-hero-actions"><a class="ne-btn ne-btn-primary" href="https://one.dali-ai.co.uk/" rel="noopener"><span>Experience DALI</span>' + ARROW + '</a><a class="ne-btn ne-btn-ghost" href="#systems"><span>Explore Our AI Systems</span></a></div>\n' +
    '          <p class="ne-origin">Born and bred in Oxford. Built for the world.</p>\n' +
    "        </div>\n" +
    "        " + stage() + "\n" +
    "      </div>\n" +
    "    </section>\n\n" +
    '    <section class="ne-section" id="systems" aria-labelledby="ne-systems-h">\n' +
    '      <span class="ne-anchor" id="roadmap"></span>\n' +
    '      <div class="wrap">\n' +
    '        <div class="ne-head"><p class="ne-eyebrow">' + D("Intelligence") + '</p><h2 class="ne-h2" id="ne-systems-h">' + gens.length + ' generations of ' + D("intelligence") + '</h2><p class="ne-lead">Each generation builds on the last. Start with ' + D("One") + ', or look ahead to what ' + D("Two") + " and " + D("Three") + " will bring.</p></div>\n" +
    '        <div class="ne-flag-grid ne-show-list">' + gens.map((g, i) => flagCard(g, i)).join("") + "</div>\n" +
    "        " + comparison() + "\n" +
    "      </div>\n" +
    "    </section>\n\n" +
    '    <section class="ne-section" id="capabilities" aria-labelledby="ne-cap-h">\n' +
    '      <div class="wrap">\n' +
    '        <div class="ne-head"><p class="ne-eyebrow">What ' + D("Can Do") + '</p><h2 class="ne-h2" id="ne-cap-h">Intelligence for thinking, creating and discovering</h2><p class="ne-lead">Each capability is labelled with the ' + D("system") + ' that offers it, and whether that system is available now or still in development.</p></div>\n' +
    "        " + capabilities() + "\n" +
    "      </div>\n" +
    "    </section>\n\n" +
    "    " + plansSection(oldHome, D("One") + " plans and top-up packs") + "\n\n" +
    '    <div id="try-dali-one" class="ne-try">\n' + trial + "    </div>\n\n" +
    "    <section class=\"ne-section\" id=\"business-tools\" aria-labelledby=\"ne-biz-h\">\n      <span class=\"ne-anchor\" id=\"ecosystem\"></span><span class=\"ne-anchor\" id=\"native-apps\"></span>\n      <div class=\"wrap\">\n        <div class=\"ne-suite-strip\">\n          <div class=\"ne-suite-copy\"><h2 id=\"ne-biz-h\"><span class=\"dali-mark\">DALI</span> Business Suite</h2><p>Find extra services for your business in one place.</p></div>\n          <a class=\"ne-link\" href=\"/business-tools/\">Explore Business Suite<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M5 12h13M13 6l6 6-6 6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></a>\n        </div>\n      </div>\n    </section>\n" +
    '    <section class="ne-section" id="community" aria-labelledby="ne-comm-h">\n' +
    '      <div class="wrap">\n' +
    '        <div class="ne-community">\n' +
    '          <div><p class="ne-eyebrow">' + D("Community") + '</p><h2 class="ne-h2" id="ne-comm-h">AI that more people can enjoy</h2><p class="ne-lead">' + D("Chat") + " is our free, friendly AI companion, and the " + D("Community") + " Hub is where people meet and stay in touch. Both are part of making AI accessible to more people.</p></div>\n" +
    '          <div class="ne-hero-actions"><a class="ne-btn ne-btn-primary" href="https://chat.dali-ai.co.uk/" rel="noopener"><span>Open ' + D("Chat") + ' Free</span>' + ARROW + '</a><a class="ne-btn ne-btn-ghost" href="/community/"><span>Visit the Community Hub</span></a></div>\n' +
    "        </div>\n" +
    "      </div>\n" +
    "    </section>\n\n" +
    '    <section class="ne-close" aria-labelledby="ne-close-h">\n' +
    '      <span class="ne-anchor" id="partnerships"></span><span class="ne-anchor" id="build-with-us"></span>\n' +
    '      <div class="wrap">\n' +
    '        <h2 class="ne-h2" id="ne-close-h">Many minds. One intelligence.</h2>\n' +
    "        <p class=\"ne-lead\">We are on a mission to build some of the world's most capable and accessible AI systems.</p>\n" +
    '        <div class="ne-hero-actions ne-close-actions"><a class="ne-btn ne-btn-primary" href="https://one.dali-ai.co.uk/" rel="noopener"><span>Experience DALI</span>' + ARROW + '</a><a class="ne-btn ne-btn-ghost" href="/company/#c-h"><span>Talk To Us About Partnerships</span></a></div>\n' +
    "      </div>\n" +
    "    </section>\n";
  const legacy = oldHome.match(/<script type="application\/json" id="legacy-anchors">[\s\S]*?<\/script>/);
  const mStart = oldHome.indexOf('  <main id="main">');
  const mEnd = oldHome.indexOf("</main>");
  let page = oldHome.slice(0, mStart) + main + (legacy ? "    " + legacy[0] + "\n" : "") + "  " + oldHome.slice(mEnd);
  page = applyChrome(page, "/");
  page = setMeta(page, { title: "DALI AI Systems | Premium AI. Your way.", description: "Premium AI. Your way. Discover DALI One, DALI Two and DALI Three from DALI AI Systems, an independent AI technology company born and bred in Oxford.", ogTitle: "DALI AI Systems | Premium AI. Your way." });
  return page;
}

/* ---------- new pages share the shell of an existing product page ---------- */
function shellPage({ path, title, description, main }) {
  const tpl = readFileSync(join(SOURCE, "products/dali-digital/index.html"), "utf8");
  const mStart = tpl.indexOf('<main id="main">');
  const mEnd = tpl.indexOf("</main>") + "</main>".length;
  let page = tpl.slice(0, mStart) + '<main id="main">\n' + main + "\n  </main>" + tpl.slice(mEnd);
  page = page.replace(/https:\/\/www\.dali-ai\.co\.uk\/products\/dali-digital\//g, SITE + path);
  page = page.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/, "");
  page = applyChrome(page, path);
  page = setMeta(page, { title, description });
  return page;
}

function businessTools() {
  const card = (t) => '<article class="ne-tool"><div class="ne-tool-top"><h3>' + shortName(t) + "</h3>" + statusPill(t) + "</div><p>" + esc(t.summary) + "</p>" + (t.note ? '<p class="ne-biz-note">' + esc(t.note) + "</p>" : "") + '<a class="ne-link" href="' + t.href + '"' + (/^https?:/.test(t.href) ? ' rel="noopener"' : "") + ">" + (/^https?:/.test(t.href) ? "Open " : "See ") + shortName(t) + ARROW + "</a></article>";
  const live = tools.filter((t) => t.status === "live");
  const dev = tools.filter((t) => t.status !== "live");
  const main =
    '    <section class="ne-gen-hero ne-dir-hero" aria-labelledby="bt-h">\n      <div class="wrap">\n' +
    '        <p class="ne-crumbs"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Business Tools</span></p>\n' +
    '        <p class="ne-eyebrow">' + D("Business Tools") + '</p>\n        <h1 class="ne-h1" id="bt-h">Practical apps. <span class="ne-h1-accent">Powered by ' + D("AI Systems") + '.</span></h1>\n' +
    '        <p class="ne-hero-lead">AI-assisted applications for payments, bookings, invoices and market intelligence. They are part of our journey and remain available here, alongside our flagship AI systems.</p>\n' +
    '        <div class="ne-hero-actions"><a class="ne-btn ne-btn-ghost" href="/#systems"><span>See ' + D("One") + ", " + D("Two") + " and " + D("Three") + "</span>" + ARROW + "</a></div>\n" +
    "      </div>\n    </section>\n" +
    '    <section class="ne-section" aria-labelledby="bt-live-h">\n      <div class="wrap">\n        <h2 class="ne-h2 ne-dir-sub" id="bt-live-h">Available now</h2>\n        <div class="ne-dir-grid">' + live.map(card).join("") + "</div>\n" +
    '        <h2 class="ne-h2 ne-dir-sub" id="bt-dev-h">In Development</h2>\n        <div class="ne-dir-grid">' + dev.map(card).join("") + "</div>\n" +
    '        <p class="ne-lead ne-dir-sub">' + D("PAY") + " is not a bank and does not hold customer funds. Card payments are processed by Stripe.</p>\n      </div>\n    </section>";
  return shellPage({ path: "/business-tools/", title: "DALI Business Tools | DALI AI Systems", description: "DALI Business Tools: AI-assisted applications for payments, bookings, invoices and market intelligence, powered by DALI AI Systems.", main });
}

function generationPage(g) {
  const dark = g.theme !== "light";
  const btn = g.status === "live" ? "ne-btn-primary" : "ne-btn-ghost";
  const heroInner =
    '        <p class="ne-crumbs"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/#systems">' + D("Intelligence") + '</a> <span aria-hidden="true">/</span> <span>' + esc(g.name) + "</span></p>\n" +
    '        <p class="ne-status-row">' + statusPill(g) + "</p>\n" +
    '        <h1 class="ne-h1" id="gen-h">' + D(g.number) + '. <span class="ne-h1-accent">' + esc(g.role) + "</span></h1>\n" +
    '        <p class="ne-hero-lead">' + esc(g.summary) + "</p>\n" +
    '        <div class="ne-hero-actions">' + (g.app ? ["<a class=\"ne-btn ", btn, "\" href=\"", g.app, "\" rel=\"noopener\"><span>", esc(g.ctaLabel), "</span>", ARROW, "</a>"].join('') : '') + '<a class="ne-btn ne-btn-ghost" href="/#compare"><span>Compare the generations</span></a></div>\n' +
    (g.id === "three" ? "<p class=\"ne-origin\">DALI Three is In Development.</p>\n" : g.status !== "live" ? '        <p class="ne-origin">You can look around the preview.</p>\n' : '        <p class="ne-origin">Try ' + esc(g.name) + " free, with no sign in needed.</p>\n");
  const hero = dark
    ? '    <section class="ne-gen-hero" aria-labelledby="gen-h"><div class="wrap"><div class="ne-dark ne-dark-' + g.id + '"><div class="ne-gen-hero-grid"><div>\n' + heroInner + '      </div><div>' + visual(g).replace('class="ne-visual ', 'class="ne-visual ne-gen-visual ') + "</div></div></div></div></section>\n"
    : '    <section class="ne-gen-hero" aria-labelledby="gen-h"><div class="wrap"><div class="ne-gen-hero-grid"><div>\n' + heroInner + '      </div><div>' + visual(g).replace('class="ne-visual ', 'class="ne-visual ne-gen-visual ') + "</div></div></div></section>\n";
  const feats = g.features.map(([h, p]) => '<article class="ne-feature"><h3>' + esc(h) + "</h3><p>" + esc(p) + "</p></article>").join("");
  const others = gens.filter((o) => o.id !== g.id).map((o) => '<a class="ne-other" href="' + o.page + '"><span>' + D(o.number) + " <span class=\"ne-biz-note\">" + esc(o.role) + "</span></span>" + statusPill(o) + "</a>").join("");
  const main = hero +
    '    <section class="ne-section" aria-labelledby="gen-f-h"><div class="wrap">\n' +
    '      <div class="ne-head"><p class="ne-eyebrow">What It Offers</p><h2 class="ne-h2" id="gen-f-h">' + esc(g.tagline) + '</h2><p class="ne-lead">' + esc(g.engineNote) + " " + g.engines.map(esc).join(", ") + "</p></div>\n" +
    '      <div class="ne-feature-grid">' + feats + "</div>\n" +
    (g.id === "one" ? '      <p class="ne-lead ne-dir-sub">Want to try it here first? <a href="/#try-dali-one">Use the free ' + D("One") + " AI Search on our homepage</a>.</p>\n" : "") +
    "    </div></section>\n" +
    (g.id === "one" ? "    " + plansSection(base("index.html"), D("One") + " plans and top-up packs") + "\n" : "") +
    '    <section class="ne-section" aria-labelledby="gen-o-h"><div class="wrap"><div class="ne-head"><p class="ne-eyebrow">The Other Generations</p><h2 class="ne-h2" id="gen-o-h">Find the right ' + D("system") + '</h2></div><div class="ne-others">' + others + "</div></div></section>";
  const desc = g.name + ", " + g.role + ", from DALI AI Systems. " + (g.status === "live" ? "Available now." : "In development.");
  return shellPage({ path: g.page, title: g.name + " | " + g.role + " | DALI AI Systems", description: desc, main });
}

function notFound(old) {
  const main =
    '    <section class="ne-404" aria-labelledby="nf-h"><div class="wrap">\n' +
    "      " + stage() + "\n" +
    '      <p class="ne-eyebrow">Page Not Found</p>\n' +
    '      <h1 class="ne-h1" id="nf-h">We couldn\'t find <span class="ne-h1-accent">that page.</span></h1>\n' +
    '      <p class="ne-hero-lead">It may have moved. These links will get you where you need to go.</p>\n' +
    '      <div class="ne-hero-actions"><a class="ne-btn ne-btn-primary" href="/"><span>Go To The Homepage</span>' + ARROW + '</a><a class="ne-btn ne-btn-ghost" href="https://one.dali-ai.co.uk/" rel="noopener"><span>Experience DALI</span></a></div>\n' +
    '      <ul class="ne-404-links">' + gens.map((g) => '<li><a href="' + g.page + '">' + D(g.number) + '</a></li>').join("") + '<li><a href="/business-tools/">Business Tools</a></li><li><a href="/community/">Community</a></li><li><a href="/company/#c-h">Support</a></li></ul>\n' +
    "    </div></section>";
  const mStart = old.indexOf('<main id="main">');
  const mEnd = old.indexOf("</main>") + "</main>".length;
  let page = old.slice(0, mStart) + '<main id="main">\n' + main + "\n  </main>" + old.slice(mEnd);
  page = applyChrome(page, "/404.html");
  page = setMeta(page, { title: "Page not found | DALI AI Systems", description: "This page could not be found. Go to the DALI AI Systems homepage to explore DALI One, DALI Two and DALI Three." });
  return page;
}

function community(old) {
  let page = applyChrome(old, "/community/");
  if (!page.includes('id="dali-chat"')) {
    const marker = '    <section class="section" id="design"';
    const block =
      '    <section class="section ne-chat-section" id="dali-chat" aria-labelledby="ne-chat-h">\n      <div class="wrap">\n' +
      '        <div class="ne-community ne-chat-card">\n' +
      '          <div><p class="ne-eyebrow">' + D("Chat") + ' <span class="ne-status ne-status-live">Free</span></p><h2 class="ne-h2" id="ne-chat-h">A free, friendly AI companion</h2><p class="ne-lead">' + D("Chat") + " is a friendly AI companion with characters, games and voice. It is free to use, and part of our commitment to making AI accessible to more people.</p></div>\n" +
      '          <div class="ne-hero-actions"><a class="ne-btn ne-btn-primary" href="https://chat.dali-ai.co.uk/" rel="noopener"><span>Open ' + D("Chat") + " Free</span>" + ARROW + "</a></div>\n" +
      "        </div>\n      </div>\n    </section>\n\n";
    if (!page.includes(marker)) throw new Error("community marker missing");
    page = page.replace(marker, block + marker);
  }
  page = setMeta(page, {});
  return page;
}

function companyIntro(html) {
  let page = html;
  const h1 = "A Small Oxford Software Business, Building Carefully";
  const lead = '<span class="dali-mark">DALI</span> AI Systems makes software that helps businesses take bookings, get paid and keep an eye on their market. We launch one product at a time and label each feature honestly.';
  if (!page.includes(h1) || !page.includes(lead)) throw new Error("company intro not found");
  page = page.replace(h1, "An Independent Oxford AI Company");
  page = page.replace(lead, '<span class="dali-mark">DALI</span> AI Systems is an independent AI technology company, born and bred in Oxford and built for the world. Our flagship AI systems are <span class="dali-mark">DALI</span> One, <span class="dali-mark">DALI</span> Two and <span class="dali-mark">DALI</span> Three, and our earlier business apps remain available as <span class="dali-mark">DALI</span> Business Tools. We launch one product at a time and label each feature honestly.');
  page = page.replace('content="About DALI AI Systems, a software company in Oxford.', 'content="About DALI AI Systems, an independent AI technology company in Oxford.');
  return page;
}

/* ---------- run ---------- */
const base = (rel) => readFileSync(join(SOURCE, rel), "utf8");
write("index.html", homepage(base("index.html")));
write("business-tools/index.html", businessTools());
for (const g of gens) write(g.page.replace(/^\//, "") + "index.html", generationPage(g));
write("404.html", notFound(base("404.html")));
write("community/index.html", community(base("community/index.html")));

const chromePages = ["products/index.html", "pricing/index.html", "company/index.html", ...["dali-book", "dali-pay", "dali-intel", "dali-connect", "dali-invoice", "dali-trust", "dali-secure", "dali-digital", "dali-enterprise"].map((s) => "products/" + s + "/index.html")];
for (const rel of chromePages) {
  const path = "/" + rel.replace(/index\.html$/, "");
  let page = applyChrome(base(rel), path);
  if (rel === "company/index.html") page = companyIntro(page);
  page = setMeta(page, {});
  write(rel, page);
}

// Sitemap: keep existing entries and add the new pages.
let sitemap = base("sitemap.xml");
for (const u of ["/business-tools/", ...gens.map((g) => g.page)]) {
  if (!sitemap.includes("<loc>" + SITE + u + "</loc>")) sitemap = sitemap.replace("</urlset>", "  <url><loc>" + SITE + u + "</loc></url>\n</urlset>");
}
write("sitemap.xml", sitemap);

console.log("Next Era pages written: " + written.join(", "));
