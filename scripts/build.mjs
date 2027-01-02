#!/usr/bin/env node
// Builds the static site from data/products.json and data/site.json.
// Usage: node scripts/build.mjs          (writes pages)
//        node scripts/build.mjs --check  (fails if committed pages are out of date)
// To add a product: add an entry to data/products.json and run the build.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launchPill, applyLaunchLabels, replaceLegacyLaunchLinks } from "./launch-labels.mjs";
import { applyDaliTwoCards, writeDaliTwoCardFragment } from "./dali-two-card.mjs";
import { icons, logo } from "./icons.mjs";
import { homeBody } from "./home-web3.mjs";
import { APP_LABEL, APP_URL, BUILD_URL, DEMO_LABEL, DEMO_URL } from "./journey.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(join(root, "data/site.json"), "utf8"));
const catalogue = JSON.parse(readFileSync(join(root, "data/products.json"), "utf8"));
const products = [...catalogue.products].sort((a, b) => a.order - b.order);
const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
const STATUS = catalogue.statusLabels;
const AVAIL = catalogue.availabilityLabels;
const CHECK = process.argv.includes("--check");

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isExternal = (href) => /^https?:\/\//.test(href);
const linkAttrs = (href) => (isExternal(href) ? ` href="${esc(href)}" rel="noopener"` : ` href="${esc(href)}"`);
const productUrl = (p) => `/products/${p.slug}/`;
const statusChip = (status) => `<span class="chip chip-${status}"><span class="chip-dot" aria-hidden="true"></span>${esc(STATUS[status])}</span>`;
const availPill = (a, label) => `<span class="pill pill-${a}">${esc(label || AVAIL[a])}</span>`;
const icon = (name) => icons[name] || icons.spark;

function button(cta, extra = "") {
  const kind = cta.kind === "secondary" ? "btn-secondary" : cta.kind === "ghost" ? "btn-ghost" : "btn-primary";
  const ext = isExternal(cta.href) ? icons.external : icons.arrow;
  return `<a class="btn ${kind}${extra}"${linkAttrs(cta.href)}><span>${esc(cta.label)}</span>${ext}</a>`;
}

/* ---------- layout ---------- */
// Link preview artwork from the DALI brand kit (brand/ui-kit/og). The date in the file name makes
// WhatsApp, iMessage and other preview caches fetch new artwork; give new artwork a new date.
const OG_WIDE = "/assets/og-dali-one-diamond.jpg?v=1";
const OG_ALT = "DALI One by DALI AI Systems on a bright Liquid Diamond card, with OpenAI, Grok and Gemini. Three Leading AIs. One Workspace.";

function head({ title, description, path, jsonld = [], extraScripts = "" }) {
  const url = site.url + path;
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n  ");
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; base-uri 'self'; connect-src 'self' https://one.dali-ai.co.uk; form-action 'self'">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(url)}">
  <meta name="theme-color" content="#05060b">
  <meta name="color-scheme" content="dark">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="DALI AI Systems">
  <meta property="og:locale" content="en_GB">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${site.url}${OG_WIDE}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(OG_ALT)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${site.url}${OG_WIDE}">
  <meta name="twitter:image:alt" content="${esc(OG_ALT)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/inter-tight-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="stylesheet" href="/assets/dali-design-system.css?v=3">
  <link rel="stylesheet" href="/assets/web3.css">
  <link rel="stylesheet" href="/assets/ui-kit/tokens.css">
  <link rel="stylesheet" href="/assets/dali-brand-tokens.css">
  <link rel="stylesheet" href="/assets/dali-universe.css">
  <link rel="stylesheet" href="/assets/generated.css">
  <link rel="stylesheet" href="/assets/liquid-diamond.css?v=7">
  <link rel="stylesheet" href="/assets/dali-infinity-fx.css?v=1">
  <link rel="stylesheet" href="/assets/dali-ux-wave1.css?v=1">
  <script src="/assets/dali-infinity-fx.js?v=1" defer></script>
  <script src="/assets/site.js" defer></script>${extraScripts ? "\n  "+extraScripts : ""}
  ${ld}
<link rel="stylesheet" href="/assets/products-community-20261229.css?v=1">
</head>`;
}

function header(current) {
  const items = site.nav
    .map((n) => `<li><a href="${esc(n.href)}"${current === n.href ? ' aria-current="page"' : ""}>${esc(n.label)}</a></li>`)
    .join("");
  return `
<body class="dk-app">
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/" aria-label="DALI AI Systems home">${logo}<span class="brand-text">DALI <span>AI SYSTEMS</span></span></a>
      <nav class="nav" aria-label="Main">
        <ul class="nav-list">${items}</ul>
      </nav>
      <div class="header-actions">
        ${button({ ...site.headerCta, kind: "primary" }, " btn-sm header-cta")}
        <details class="menu">
          <summary aria-label="Open menu"><span class="menu-bars" aria-hidden="true"></span><span class="menu-label">Menu</span></summary>
          <div class="menu-panel">
            <ul>${items}</ul>
            ${button({ ...site.headerCta, kind: "primary" }, " btn-block")}
          </div>
        </details>
      </div>
    </div>
  </header>`;
}

function footer() {
  const live = products.map((p) => {
    if (p.slug === "dali-digital") return '<li class="footer-product-described"><a href="/products/dali-two/"><span class="footer-product-title"><span class="dali-mark">DALI</span> Two</span><span class="footer-product-note">Six AI engines in one</span></a> <span class="chip chip-in-development badge-dev badge-dev-neon"><svg class="dev-spanner" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>In Development</span>' + launchPill(JSON.parse(readFileSync(join(root, "data/generations.json"), "utf8")).generations.find((g) => g.id === "two")) + '</li>';
    if (p.slug === "dali-enterprise") return '<li class="footer-product-described"><a href="/products/dali-three/"><span class="footer-product-title"><span class="dali-mark">DALI</span> Three</span><span class="footer-product-note">The Foundations Are Being Engineered.</span></a> <span class="chip chip-architecting">Architecting</span></li>';
    return `<li><a href="${productUrl(p)}">${esc(p.name)}</a> ${statusChip(p.status)}</li>`;
  }).join("");
  const year = 2026;
  return `
  <footer class="site-footer">
    <div class="footer-glow" aria-hidden="true"></div>
    <div class="wrap footer-top">
      <div class="footer-brand">
        <a class="brand" href="/">${logo}<span class="brand-text">DALI <span>AI SYSTEMS</span></span></a>
        <p>Payment and business software, built in Oxford. Home of DALI PAY.</p>
        <p><a href="mailto:${site.email}">${site.email}</a></p>
        <div class="actions footer-actions">${button({ label: DEMO_LABEL, href: DEMO_URL }, " btn-sm")}${button({ label: APP_LABEL, href: APP_URL, kind: "secondary" }, " btn-sm")}</div>
      </div>
      <div class="footer-cols">
        <div>
          <h2 class="footer-h">Products</h2>
          <ul class="footer-list footer-products">${live}</ul>
        </div>
        <div>
          <h2 class="footer-h">DALI PAY</h2>
          <ul class="footer-list">
            <li><a href="${APP_URL}" rel="noopener">${APP_LABEL}</a></li>
            <li><a href="/products/dali-pay/">About DALI PAY</a></li>
            <li><a href="/products/dali-pay/#install">Install From The Web</a></li>
            <li><a href="${DEMO_URL}" rel="noopener">${DEMO_LABEL}</a></li>
            <li><a href="${BUILD_URL}" rel="noopener">Build With Us</a></li>
            <li><a href="https://pay.dali-ai.co.uk/privacy" rel="noopener">DALI PAY Privacy</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer-h">Company</h2>
          <ul class="footer-list">
            <li><a href="/company/">About And Legal</a></li>
            <li><a href="/company/#why-dali">Why <span class="dali-mark">DALI</span></a></li>
            <li><a href="/products/">All Products</a></li>
            <li><a href="/pricing/">Pricing</a></li>
            <li><a href="/#dali-generations">Direction</a></li>
            <li><a href="https://app.dali-ai.co.uk/privacy" rel="noopener">DALI Intel Privacy</a></li>
            <li><a href="https://app.dali-ai.co.uk/terms" rel="noopener">DALI Intel Terms</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="wrap footer-legal">
      <p><strong>&copy; ${year} DALI AI Systems Ltd.</strong> ${esc(site.legalLine)} Registered with the Information Commissioner's Office, registration number ${site.ico}.</p>
      <p>DALI PAY is not a bank and does not hold customer funds. Card payments are processed by Stripe. DALI does not offer cryptoasset investment, exchange or custody services, and nothing on this site is an invitation to buy, sell or hold cryptoassets. Blockchain and messaging payment features are in development and are not available.</p>
      <p>Third party names are used for identification only; no partnership or endorsement is implied. Coin symbols on this site are original illustrations, not third party logos. DALI Trust and DALI Secure are DALI product names, not external certifications.</p>
      <p>WhatsApp is a trademark of WhatsApp LLC. DALI is not affiliated with or endorsed by WhatsApp or Meta.</p>
    </div>
  </footer>
  <link rel="stylesheet" href="/albie-2/albie-widget.css?v=18" data-albie-board="chalk">
  <script src="/albie-2/albie-widget.js?v=18" data-albie-site="website" data-albie-board="chalk" data-albie-games="on" defer></script>
</body>
</html>
`;
}

// Owner rule: Title Case on every word of headings. Words that already
// contain a capital (iOS, DALI, P2P) and tokens without letters are left alone.
const titleCaseWord = (w) => (/[A-Z]/.test(w) || !/^[a-z]/.test(w) ? w : w[0].toUpperCase() + w.slice(1));
const titleCaseHeadings = (html) =>
  html.replace(/(<h[1-3]\b[^>]*>)([\s\S]*?)(<\/h[1-3]>)/g, (_, open, inner, close) =>
    open + inner.replace(/(^|>)([^<]+)/g, (m, lead, text) => lead + text.replace(/(^|[\s(])([a-z][\w']*)/g, (mm, sp, w) => sp + titleCaseWord(w))) + close);

function page({ title, description, path, current, body, jsonld, extraScripts = "" }) {
  return titleCaseHeadings(head({ title, description, path, jsonld, extraScripts }) + header(current) + `\n  <main id="main">\n${body}\n  </main>` + footer());
}

/* ---------- shared blocks ---------- */
function sectionHead(eyebrow, title, lead, id) {
  return `<div class="section-head">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h2 id="${id}">${esc(title)}</h2>
        ${lead ? `<p class="lead">${esc(lead)}</p>` : ""}
      </div>`;
}

function flowBlock(compact = false) {
  const steps = site.flow
    .map((s, i) => `<li class="flow-step flow-d${i}"><span class="flow-num">${String(i + 1).padStart(2, "0")}</span><span class="flow-text"><strong>${esc(s.title)}</strong><span>${esc(s.body)}</span></span></li>`)
    .join("");
  return `<ol class="flow${compact ? " flow-compact" : ""}" aria-label="How Book & Pay works, step by step">${steps}</ol>`;
}

function platformPills(keys) {
  return keys
    .map((k) => {
      const pl = site.platforms[k];
      return `<li class="platform"><span class="platform-name">${esc(pl.label)}</span>${availPill(pl.availability, pl.availability === "today" ? "Today" : undefined)}${pl.note ? `<span class="platform-note">${esc(pl.note)}</span>` : ""}</li>`;
    })
    .join("");
}

function productCard(p) {
  return `<li class="card product-card accent-${p.accent}">
          <a class="card-link" href="${productUrl(p)}">
            <span class="product-top"><span class="tile-icon">${icon(p.icon)}</span>${statusChip(p.status)}</span>
            <span class="product-name">${esc(p.name)}${p.flag ? ` <span class="flag">${esc(p.flag)}</span>` : ""}</span>
            <span class="product-tagline">${esc(p.tagline)}</span>
            <span class="product-access">${esc(p.access)}</span>
            <span class="card-more">View ${esc(p.short)} ${icons.arrow}</span>
          </a>
        </li>`;
}

function productGrid(list) {
  return `<ul class="product-grid">${list.map(productCard).join("")}</ul>`;
}

function ecosystemMap() {
  const nodes = products.filter((p) => p.ecosystem);
  const n = nodes.length;
  const lines = nodes
    .map((p, i) => {
      const { x, y } = ecoPos(i, n);
      return `<line class="eco-line eco-line-${p.slug} line-${p.status}" x1="50" y1="39" x2="${x}" y2="${y * 0.78}" vector-effect="non-scaling-stroke"/>`;
    })
    .join("");
  const items = nodes
    .map(
      (p, i) => `<li class="eco-node eco-pos-${i} accent-${p.accent}">
            <a href="${productUrl(p)}" data-eco="${p.slug}">
              <span class="eco-icon">${icon(p.icon)}</span>
              <span class="eco-name">${esc(p.short)}</span>
              ${p.flag ? `<span class="flag">${esc(p.flag)}</span>` : statusChip(p.status)}
            </a>
          </li>`
    )
    .join("");
  const details = nodes
    .map(
      (p) => `<div class="eco-detail" data-eco-detail="${p.slug}" hidden>
            <p class="eco-detail-top">${statusChip(p.status)} <span class="eco-detail-access">${esc(p.access)}</span></p>
            <p class="eco-detail-name">${esc(p.name)}</p>
            <p>${esc(p.summary)}</p>
            <a class="text-link" href="${productUrl(p)}">Explore ${esc(p.short)} ${icons.arrow}</a>
          </div>`
    )
    .join("");
  return `<div class="eco card">
        <div class="eco-map">
          <svg class="eco-lines" viewBox="0 0 100 78" preserveAspectRatio="none" aria-hidden="true" focusable="false">${lines}</svg>
          <div class="eco-core"><span class="eco-core-ring" aria-hidden="true"></span><span class="eco-core-fx" aria-hidden="true"><span class="eco-fx-clip"><span class="eco-fx-aurora eco-fx-a"></span><span class="eco-fx-aurora eco-fx-b"></span><span class="eco-fx-aurora eco-fx-c"></span></span><span class="eco-fx-sparks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span><span class="eco-core-lockup"><span class="eco-core-symbol"><img class="eco-core-logo" src="/assets/dali-symbol.svg?v=2026-12-06" width="180" height="120" alt="DALI AI Systems"><span class="eco-core-shine" aria-hidden="true"></span></span><span class="eco-core-name"><span class="dali-mark">DALI</span> AI Systems</span></span></div>
          <ul class="eco-nodes" aria-label="DALI ecosystem modules"><li class="eco-node eco-pos-0 accent-emerald"><a href="/products/dali-book/" data-eco="book-and-pay"><span class="eco-icon"><svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 14.5l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="eco-name">DALI BOOK</span><span class="flag">Ready For Partner Launch</span></a></li><li class="eco-node eco-pos-1 accent-violet"><a href="/products/dali-pay/" data-eco="dali-pay"><span class="eco-icon"><svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="eco-name">DALI PAY</span><span class="chip chip-live"><span class="chip-dot" aria-hidden="true"></span>Available Now</span></a></li><li class="eco-node eco-pos-2 accent-blue"><a href="/products/dali-connect/" data-eco="dali-connect"><span class="eco-icon"><svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="eco-name">DALI CONNECT</span><span class="chip chip-live"><span class="chip-dot" aria-hidden="true"></span>Available Now</span></a></li><li class="eco-node eco-pos-3 accent-crypto"><a href="/#blockchain" data-eco="crypto-adoption"><span class="eco-icon"><span class="eco-coins"><span class="eco-coin eco-coin-sol" aria-hidden="true"><span class="eco-coin-face">◎</span></span><span class="eco-coin eco-coin-btc" aria-hidden="true"><span class="eco-coin-face">₿</span></span><span class="eco-coin eco-coin-eth" aria-hidden="true"><span class="eco-coin-face">◆</span></span><span class="eco-coin-link" aria-hidden="true"></span></span></span><span class="eco-core-lockup"><span class="eco-core-symbol"><img class="eco-core-logo" src="/assets/dali-symbol.svg?v=2026-12-06" width="180" height="120" alt="DALI AI Systems"><span class="eco-core-shine" aria-hidden="true"></span></span><span class="eco-core-name"><span class="dali-mark">DALI</span> AI Systems</span></span></div>
          <ul class="eco-nodes" aria-label="DALI ecosystem modules">${items}</ul>
        </div>
        <div class="eco-side">
          <div class="eco-detail is-default" data-eco-detail="default">
            <p class="eco-detail-name">One Account, Shared Verification</p>
            <p>Each module shares the same identity, the same payment checks and the same record of what happened. Hover or tap a module to see where it stands today.</p>
          </div>
          ${details}
          <div aria-live="polite" class="sr-only" id="eco-live"></div>
          <h3 class="eco-platform-h">Where It Works</h3>
          <ul class="platforms">${platformPills(Object.keys(site.platforms))}</ul>
        </div>
      </div>`;
}

function ecoPos(i, n) {
  // Positions on an ellipse around the centre, starting at the top. Returned in 0..100 units.
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return { x: +(50 + 38 * Math.cos(a)).toFixed(2), y: +(50 + 40 * Math.sin(a)).toFixed(2) };
}

function roadmap() {
  return `<ol class="roadmap">${site.roadmap
    .map((r) => {
      const p = bySlug[r.product];
      return `<li class="road road-${r.availability}">
          <span class="road-num">${r.phase}</span>
          <div class="road-body">
            <p class="road-top"><strong>${esc(r.title)}</strong> ${availPill(r.availability, r.label)}</p>
            <p>${esc(r.body)}</p>
            ${p ? `<a class="text-link" href="${productUrl(p)}">${esc(p.name)} ${icons.arrow}</a>` : ""}
          </div>
        </li>`;
    })
    .join("")}</ol>`;
}

function tiers(pr) {
  const notes = (pr.notes || []).length
    ? `<div class="card tier-notes"><ul class="ticks">${pr.notes.map((n) => `<li>${icons.check}${esc(n)}</li>`).join("")}</ul></div>`
    : "";
  return `<ul class="tiers">${pr.tiers
    .map(
      (t) => `<li class="card tier${t.featured ? " tier-featured" : ""}">
          <h3>${esc(t.name)}</h3>
          <p class="tier-price${/^£/.test(t.price) ? "" : " tier-price-text"}"><span class="num">${esc(t.price)}</span> <span>${esc(t.period)}</span></p>
          ${t.annual ? `<p class="tier-annual">${esc(t.annual)}</p>` : ""}
          <p class="tier-fee">${esc(t.fee)}</p>
          <p class="tier-body">${esc(t.body)}</p>
          ${(t.features || []).length ? `<ul class="tier-features">${t.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
          ${availPill(t.availability || "early", t.label)}
          ${button({ ...(t.cta || pr.cta), kind: (t.cta && t.cta.kind) || (t.featured ? "primary" : "secondary") }, " btn-block")}
        </li>`
    )
    .join("")}</ul>
      ${notes}
      <p class="fine">${esc(pr.footnote)}</p>`;
}

function phoneMock() {
  return `<div class="phone" aria-hidden="true">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            <p class="ph-brand"><img class="ph-logo dds-mark" src="/assets/dali-symbol-small.svg?v=2026-12-06" alt="" aria-hidden="true"> DALI <span>BOOK &amp; PAY</span></p>
            <div class="ph-card ph-hero">
              <p class="ph-eyebrow">Book online</p>
              <p class="ph-title">Studio Nine Hair</p>
              <p class="ph-sub">Cut, colour and finish</p>
            </div>
            <div class="ph-card">
              <p class="ph-row"><span>Full colour and cut</span><strong class="num">£120.00</strong></p>
              <p class="ph-row ph-muted"><span>Sat 12 Dec, 10:30</span><span>90 min</span></p>
              <p class="ph-deposit">Deposit <span class="num">£24.00</span></p>
            </div>
            <ol class="ph-timeline">
              <li class="done">Booking created</li>
              <li class="done">Invoice issued</li>
              <li class="now">Deposit confirmed by Stripe</li>
              <li>Balance after appointment</li>
            </ol>
            <div class="ph-card"><p class="ph-row"><span>Invoice INV-0042</span><span class="ph-issued">Issued</span></p><p class="ph-row ph-muted"><span>Balance after appointment</span><span class="num">£96.00</span></p></div>
            <p class="ph-pay">Pay Deposit <span class="num">£24.00</span></p>
            <p class="ph-test">Illustrative Example In Test Mode</p>
          </div>
        </div>
        <div class="float-chat" aria-hidden="true">
          <p class="bubble bubble-in">Can I book Saturday morning?</p>
          <p class="bubble bubble-out">Of course. Here's my booking link.</p>
        </div>`;
}

/* ---------- DALI PAY legacy sections, ported from the previous homepage ---------- */
function feeTable() {
  // One package (owner, 15 Dec 2026): the DALI Suite has a 3 Day Free Trial, then weekly, monthly or yearly. Source: assets/dali-pricing.json.
  const P = JSON.parse(readFileSync(join(root, "assets/dali-pricing.json"), "utf8"));
  const g = (p) => "£" + (p / 100).toFixed(2);
  const rows = [{ name: P.suiteName + " (PAY, BOOK, INVOICE, INTEL And SuperChat)", pence: P.suitePence }]
    .map((t) => `<tr><td>${esc(t.name)}</td><td class="num">${g(t.pence.week)}</td><td class="num">${g(t.pence.month)}</td><td class="num">${g(t.pence.year)}</td></tr>`)
    .join("");
  return `<div class="table-wrap"><table class="fee-table">
          <caption>${P.trialDays} Day Free Trial, Then Weekly, Monthly Or Yearly</caption>
          <thead><tr><th scope="col">Plan</th><th scope="col">Weekly</th><th scope="col">Monthly</th><th scope="col">Yearly</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>`;
}
const PAY_SECTIONS = {
  signup: () => `
    <section class="section" id="signup" aria-labelledby="signup-h">
      <div class="wrap split">
        ${sectionHead("Start Free Trial", "Start your DALI PAY free trial", "Explore DALI PAY with a 3 Day Free Trial. Your card is taken up front and you can cancel before the trial ends. The public demo is free and does not need an account.", "signup-h")}
        <div class="card">
          <ul class="ticks">
            <li>${icons.check}A 3 Day Free Trial, with your card taken up front. You can cancel before it ends.</li>
            <li>${icons.check}Free access to the public demo. No real money moves in the demo.</li>
            <li>${icons.check}Personal requests are a free test feature. No real money moves.</li>
            <li>${icons.check}Business invoicing has no DALI fee on payments, and is included in the DALI Suite.</li>
          </ul>
          <div class="actions">${button({ label: "Start Free Trial", href: "https://pay.dali-ai.co.uk/register" })}${button({ label: DEMO_LABEL, href: DEMO_URL, kind: "secondary" })}</div>
        </div>
      </div>
    </section>`,
  install: () => `
    <section class="section" id="install" aria-labelledby="install-h">
      <div class="wrap">
        ${sectionHead("Install DALI PAY", "Install DALI PAY free, straight from our website", "No app store needed. DALI PAY installs on iPhone, iPad, Android phones and tablets, and computers. It opens full screen like any other app and stays up to date by itself.", "install-h")}
        <ul class="install-grid">
          <li class="card install-step" data-device="ios"><span class="tile-icon">${icons.phone}</span><h3>iPhone and iPad</h3><ol><li>Open pay.dali-ai.co.uk/install in Safari.</li><li>Tap the Share button, then Add to Home Screen.</li><li>Tap Add.</li></ol></li>
          <li class="card install-step" data-device="android"><span class="tile-icon">${icons.phone}</span><h3>Android</h3><ol><li>Open pay.dali-ai.co.uk/install in Chrome.</li><li>Tap Install DALI PAY Free and confirm.</li><li>Prefer an app file? Download the signed Android app (APK) from the install page.</li></ol></li>
          <li class="card install-step" data-device="desktop"><span class="tile-icon">${icons.laptop}</span><h3>Computer</h3><ol><li>Open pay.dali-ai.co.uk/install in Chrome or Edge.</li><li>Click Install DALI PAY Free, or the install icon in the address bar.</li><li>On a Mac with Safari, choose File, then Add to Dock.</li></ol></li>
        </ul>
        <div class="actions">${button({ label: "Install DALI PAY Free", href: "https://pay.dali-ai.co.uk/install" })}</div>
        <p class="fine">Google Play and the App Store: Available After Approval. Notifications are optional and never show amounts or names.</p>
      </div>
    </section>`,
  livetrack: () => `
    <section class="section" id="livetrack" aria-labelledby="livetrack-h">
      <div class="wrap split">
        ${sectionHead("DALI PAY LiveTrack", "Don't just send money. Know where it is.", "Follow a payment from the request to confirmed receipt. LiveTrack only moves on when a verified provider event arrives. Returning from a bank app is not, on its own, proof of payment.", "livetrack-h")}
        <figure class="card tracker">
          <figcaption class="eyebrow">Illustrative Example</figcaption>
          <p class="tracker-amount num">£100.00</p>
          <ol class="tracker-steps"><li class="done">Requested</li><li class="done">Authorised</li><li class="now">On its way</li><li>Received</li></ol>
          ${button({ label: "Explore DALI PAY LiveTrack", href: "https://pay.dali-ai.co.uk/livetrack", kind: "secondary" }, " btn-block")}
        </figure>
      </div>
    </section>`,
  fees: () => `
    <section class="section" id="fees" aria-labelledby="fees-h">
      <div class="wrap split">
        ${sectionHead("Pricing", "Included in the DALI Suite, with no DALI fee on payments", "Personal requests are free. DALI takes no fee from your payments on any plan. You pay Stripe's own card fee, from 1.5% plus 20p for a standard UK card, and the DALI Suite after your 3 Day Free Trial: £5.99 a week, £13.99 a month or £99.99 a year. It includes DALI PAY, BOOK, INVOICE, INTEL and SuperChat.", "fees-h")}
        <div class="card">${feeTable()}
          <p class="fine">The DALI Suite is available now, with a 3 Day Free Trial, and you start it in DALI PAY. DALI AI Systems is not VAT registered, so no VAT is added. Business plans are not available in the iPhone app.</p>
          ${button({ label: "Open The Cost Calculator", href: "https://pay.dali-ai.co.uk/pricing", kind: "secondary" })}
        </div>
      </div>
    </section>`,
  gallery: () => `
    <section class="section" id="invoice-designs" aria-labelledby="gallery-h">
      <div class="wrap">
        ${sectionHead("Invoicing", "Your business deserves more than an ordinary invoice", "These are design concepts for DALI PAY invoices. Request a bespoke invoice design and you'll receive 3, 4 or 5 concepts, depending on your package. Designs are created by hand. There is no invoice editor, builder, generator or template.", "gallery-h")}
        <ul class="gallery">${[
          ["invoice-emerald", "Dark Emerald"],
          ["invoice-crystal", "Bright Crystal"],
          ["invoice-gold", "Gold And Emerald"],
          ["invoice-luxe", "Executive Luxe"]
        ]
          .map(([f, n]) => `<li><a class="gallery-item" href="/media/${f}.jpg"><img src="/media/${f}.jpg" alt="${n} invoice design concept" loading="lazy" decoding="async" width="900" height="1200"><span>${n} <span class="fine">Design Concept</span></span></a></li>`)
          .join("")}</ul>
        <div class="actions">${button({ label: "Create My Business Invoice", href: "https://pay.dali-ai.co.uk/login?next=%2Fapp%2Finvoices" })}${button({ label: "Request A Bespoke Invoice Design", href: "https://pay.dali-ai.co.uk/bespoke", kind: "secondary" })}</div>
      </div>
    </section>`,
  demo: () => `
    <section class="section" id="demo" aria-labelledby="demo-h">
      <div class="wrap split">
        ${sectionHead("Simulation, no real money moves", "What if paying someone was as easy as messaging them?", "A short preview of a DALI PAY payment request. It is a simulation only. It never takes bank details and it never moves money. For the full public demo, no account is needed.", "demo-h")}
        <div class="card journey" id="journey-panel">
          <p class="bubble bubble-in">Can you send me £25?</p>
          <p class="bubble bubble-out">Of course.</p>
          <div class="journey-request">
            <p class="eyebrow">DALI PAY request</p>
            <p class="tracker-amount num">£25.00</p>
            <p class="fine">From Amelia Carter. Reference DEMO-001</p>
          </div>
          <button type="button" class="btn btn-secondary btn-block" id="journey-review">Review Payment</button>
          <button type="button" class="btn btn-secondary btn-block" id="journey-auth">Simulate Bank Authorisation</button>
          <p class="journey-confirm" id="journey-confirm" tabindex="-1">${icons.check}Demo payment confirmed. No actual money moved.</p>
          ${button({ label: DEMO_LABEL, href: DEMO_URL, kind: "ghost" }, " btn-block")}
        </div>
      </div>
    </section>`,
  developers: () => `
    <section class="section" id="developers" aria-labelledby="dev-h">
      <div class="wrap">
        <div class="card band">
          <div>
            <p class="eyebrow">${availPill("approval")}</p>
            <h2 id="dev-h">Build with DALI PAY</h2>
            <p>Explore payment orchestration, invoicing integrations and developer tools. The developer API is not available yet. Join the waiting list or read the public pages, and contact us if you are planning an integration.</p>
          </div>
          <div class="actions">${button({ label: "Join The Waiting List", href: "https://pay.dali-ai.co.uk/waitlist" })}${button({ label: "Developer Information", href: "https://pay.dali-ai.co.uk/developers", kind: "secondary" })}${button({ label: "Contact DALI PAY", href: "https://pay.dali-ai.co.uk/contact", kind: "ghost" })}</div>
        </div>
      </div>
    </section>`
};

/* ---------- pages ---------- */
function home() {
  const body = homeBody({ site, products, bySlug, productUrl, esc, icons, icon, button, statusChip, ecosystemMap }) + `
    <script type="application/json" id="legacy-anchors">${JSON.stringify(site.legacyAnchors)}</script>`;
  return page({
    // Owner supplied sharing title and description (branding directive, 6 Dec 2026).
    title: "DALI PAY | Welcome to the New Age of Money",
    description: "Discover the next generation of payments. DALI PAY is building a future where cryptocurrency, traditional money and everyday messaging platforms connect seamlessly. Crypto payments are not available yet. Experience our free interactive demo and be part of our journey.",
    path: "/",
    current: "/",
    extraScripts: '<script src="/assets/fx-home.js" defer></script>\n<script src="/assets/universe.js" defer></script>',
    body,
    jsonld: [
      { "@context": "https://schema.org", "@type": "Organization", name: "DALI AI Systems", url: site.url, email: site.email, logo: `${site.url}/favicon.svg`, address: { "@type": "PostalAddress", addressLocality: "Oxford", addressCountry: "GB" } },
      { "@context": "https://schema.org", "@type": "WebSite", name: "DALI AI Systems", url: site.url }
    ]
  });
}

function productPage(p) {
  const feats = p.features
    .map(
      (f) => `<li class="card feature">
          <p class="feature-top"><strong>${esc(f.title)}</strong>${availPill(f.availability)}</p>
          <p>${esc(f.body)}</p>
          ${f.href ? `<a class="text-link"${linkAttrs(f.href)}>Find out more ${icons.arrow}</a>` : ""}
        </li>`
    )
    .join("");
  const steps = p.steps
    ? `<section class="section" aria-labelledby="steps-h"><div class="wrap">${sectionHead("Getting started", `Start with ${p.name} in three steps`, null, "steps-h")}<ol class="steps">${p.steps
        .map((s, i) => `<li class="card"><span class="flow-num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`)
        .join("")}</ol></div></section>`
    : "";
  const flow = p.showFlow
    ? `<section class="section" id="how-it-works" aria-labelledby="flow-h"><div class="wrap split split-wide"><div>${sectionHead("How it works", "From first message to final payment", "Seven steps, the same for personal, business and enterprise bookings.", "flow-h")}</div><div class="card flow-card">${flowBlock()}</div></div></section>`
    : "";
  const pricing = p.pricing
    ? `<section class="section" id="${p.pricing.id}" aria-labelledby="pp-h"><div class="wrap">${sectionHead("Pricing", p.pricing.title, p.pricing.intro, "pp-h")}${tiers(p.pricing)}</div></section>`
    : "";
  const extra = (p.sections || []).map((k) => (PAY_SECTIONS[k] ? PAY_SECTIONS[k]() : "")).join("");
  const plat = p.platforms && p.platforms.length
    ? `<div class="card side-card"><h2 class="side-h">Where it works</h2><ul class="platforms">${platformPills(p.platforms)}</ul></div>`
    : "";
  const links = p.links && p.links.length
    ? `<div class="card side-card"><h2 class="side-h">Useful links</h2><ul class="link-list">${p.links.map((l) => `<li><a${linkAttrs(l.href)}>${esc(l.label)} ${isExternal(l.href) ? icons.external : icons.arrow}</a></li>`).join("")}</ul></div>`
    : "";
  const related = (p.related || []).map((s) => bySlug[s]).filter(Boolean);
  const body = `
    <section class="hero hero-product accent-${p.accent}" aria-labelledby="hero-h">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/products/">Products</a></li><li aria-current="page">${esc(p.name)}</li></ol></nav>
        <div class="product-hero">
          <div>
            <p class="eyebrow eyebrow-accent">${statusChip(p.status)} <span>${esc(p.access)}</span>${p.flag ? ` <span class="flag">${esc(p.flag)}</span>` : ""}</p>
            <h1 id="hero-h"><span class="tile-icon tile-lg">${icon(p.icon)}</span>${esc(p.name)}</h1>
            <p class="hero-tagline">${esc(p.tagline)}</p>
            <p class="lead">${esc(p.summary)}</p>
            <div class="actions">${p.ctas.map((c) => button(c)).join("")}</div>
          </div>
          <aside class="notice" aria-label="Current status"><p class="notice-h">Where It Stands Today</p><p>${esc(p.notice)}</p></aside>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="about-h">
      <div class="wrap split split-wide">
        <div>
          <h2 id="about-h" class="h-sm">About ${esc(p.name)}</h2>
          ${p.intro.map((t) => `<p class="prose">${esc(t)}</p>`).join("")}
        </div>
        <div class="side-stack">${plat}${links}</div>
      </div>
    </section>

    <section class="section" aria-labelledby="feat-h">
      <div class="wrap">
        ${sectionHead("Features", "What you can use, and when", null, "feat-h")}
        <ul class="feature-grid">${feats}</ul>
      </div>
    </section>
    ${flow}${steps}${pricing}${extra}
    ${related.length ? `<section class="section" aria-labelledby="rel-h"><div class="wrap">${sectionHead("Related", "Works well with", null, "rel-h")}${productGrid(related)}</div></section>` : ""}
    <section class="section" aria-labelledby="cta-h">
      <div class="wrap"><div class="card band band-hero"><div><h2 id="cta-h">${esc(p.ctas[0].label)}</h2><p>${esc(p.summary)}</p></div><div class="actions">${p.ctas.map((c) => button(c)).join("")}</div></div></div>
    </section>`;
  return page({
    title: `${p.name} | ${p.tagline.replace(/\.$/, "")} | DALI AI Systems`,
    description: p.metaDescription,
    path: productUrl(p),
    current: p.slug === "book-and-pay" ? "/products/book-and-pay/" : "/products/",
    body,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Products", item: `${site.url}/products/` },
          { "@type": "ListItem", position: 3, name: p.name, item: `${site.url}${productUrl(p)}` }
        ]
      }
    ]
  });
}

function productsIndex() {
  const groups = ["live", "in-development", "future"]
    .map((s) => `<h2 class="group-h">${statusChip(s)} ${esc(STATUS[s])}</h2>${productGrid(products.filter((p) => p.status === s))}`)
    .join("");
  const body = `
    <section class="hero hero-product" aria-labelledby="hero-h">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="wrap">
        <p class="eyebrow">Products</p>
        <h1 id="hero-h">All DALI Products, And Where Each One Stands</h1>
        <p class="lead">Start with what is available now. Products in development and future plans are labelled clearly, with Early Access or interest lists where they are open.</p>
      </div>
    </section>
    <section class="section section-tight" aria-label="Product list"><div class="wrap">${groups}</div></section>
    <section class="section" aria-labelledby="eco-h"><div class="wrap">${sectionHead("Ecosystem", "How the modules fit together", null, "eco-h")}${ecosystemMap()}</div></section>`;
  return page({ title: "Products | DALI AI Systems", description: "All DALI AI Systems products: DALI Book & Pay, DALI PAY, DALI Intel and the modules in development, each marked Available Now, In Development or Exploring.", path: "/products/", current: "/products/", body });
}

function pricingPage() {
  const bp = bySlug["book-and-pay"];
  const body = `
    <section class="hero hero-product" aria-labelledby="hero-h">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="wrap">
        <p class="eyebrow">Pricing</p>
        <h1 id="hero-h">Clear prices, published before you commit</h1>
        <p class="lead">Each product has its own pricing. Nothing on this page can be bought yet unless it says so, and you'll always see the final price before you pay.</p>
      </div>
    </section>
    <section class="section section-tight" id="book-and-pay" aria-labelledby="bp-h">
      <div class="wrap">
        ${sectionHead("DALI Book & Pay", bp.pricing.title, bp.pricing.intro, "bp-h")}
        ${tiers(bp.pricing)}
      </div>
    </section>
    <section class="section" id="dali-pay" aria-labelledby="dp-h">
      <div class="wrap split">
        ${sectionHead("DALI PAY", "Included in the DALI Suite, with no DALI fee on payments", "Personal requests are free. DALI takes no fee from your payments on any plan. You pay Stripe's own card fee, from 1.5% plus 20p for a standard UK card, and the DALI Suite after your 3 Day Free Trial: £5.99 a week, £13.99 a month or £99.99 a year. It includes DALI PAY, BOOK, INVOICE, INTEL and SuperChat.", "dp-h")}
        <div class="card">${feeTable()}
          <p class="fine">The DALI Suite is available now, with a 3 Day Free Trial, and you start it in DALI PAY. DALI AI Systems is not VAT registered, so no VAT is added.</p>
          ${button({ label: "Open The Cost Calculator", href: "https://pay.dali-ai.co.uk/pricing", kind: "secondary" })}
        </div>
      </div>
    </section>
    <section class="section" id="dali-intel" aria-labelledby="di-h">
      <div class="wrap">
        <div class="card band">
          <div>
            <p class="eyebrow">DALI Intel ${statusChip("live")}</p>
            <h2 id="di-h">Start free, subscribe to run checks</h2>
            <p>Create an account and add the pages you want to watch without paying. Checking pages, reports, exports and the 7 day digest need a paid subscription, shown in the app before you subscribe.</p>
          </div>
          <div class="actions">${button({ label: "Create A DALI Intel Account", href: "https://app.dali-ai.co.uk/register" })}</div>
        </div>
      </div>
    </section>
    <section class="section" aria-labelledby="ent-h">
      <div class="wrap">
        <div class="card band">
          <div><h2 id="ent-h">Larger organisation?</h2><p>DALI Enterprise licensing is a future product. Tell us what you need and we'll be in touch when terms are ready.</p></div>
          <div class="actions">${button({ label: "Email Us About Licensing", href: `mailto:${site.email}?subject=DALI%20Enterprise%20licensing`, kind: "secondary" })}</div>
        </div>
      </div>
    </section>`;
  return page({ title: "Pricing | DALI AI Systems", description: "Pricing for DALI Book & Pay and DALI PAY business invoicing: Starter, Pro, Business, Enterprise and Partners, plus DALI Intel subscriptions. Paid plans are in Early Access.", path: "/pricing/", current: "/pricing/", body });
}

function companyPage() {
  const body = `
    <section class="hero hero-product" aria-labelledby="hero-h">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="wrap">
        <p class="eyebrow">Company</p>
        <h1 id="hero-h">A small Oxford software business, building carefully</h1>
        <p class="lead">DALI AI Systems makes software that helps businesses take bookings, get paid and keep an eye on their market. We launch one product at a time and label each feature honestly.</p>
      </div>
    </section>
    <section class="section section-tight" aria-labelledby="details-h">
      <div class="wrap split">
        <div>
          <h2 id="details-h" class="h-sm">Company details</h2>
          <dl class="details">
            <div><dt>Trading name</dt><dd>DALI AI Systems</dd></div>
            <div><dt>Company</dt><dd>DALI AI Systems Ltd</dd></div>
            <div><dt>Location</dt><dd>Oxford, United Kingdom</dd></div>
            <div><dt>ICO registration</dt><dd>${site.ico}</dd></div>
            <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
          </dl>
        </div>
        <div class="card">
          <h2 class="side-h">Policies</h2>
          <ul class="link-list">
            <li><a href="https://pay.dali-ai.co.uk/privacy" rel="noopener">DALI PAY privacy notice ${icons.external}</a></li>
            <li><a href="https://app.dali-ai.co.uk/privacy" rel="noopener">DALI Intel privacy policy ${icons.external}</a></li>
            <li><a href="https://app.dali-ai.co.uk/terms" rel="noopener">DALI Intel terms of service ${icons.external}</a></li>
          </ul>
          <p class="fine">This website does not use cookies, analytics or tracking scripts.</p>
        </div>
      </div>
    </section>
    <section class="section" aria-labelledby="how-h">
      <div class="wrap">
        ${sectionHead("How we work", "What you can expect from us", null, "how-h")}
        <ul class="trust-grid">
          <li class="card"><h3>Honest status</h3><p>Each product is marked Available Now, In Development or Exploring. Features waiting on a provider are labelled Available After Approval.</p></li>
          <li class="card"><h3>No borrowed credibility</h3><p>We name WhatsApp, Stripe, Apple, Google and others only to say which channels and services we use. None of them endorse DALI.</p></li>
          <li class="card"><h3>Test Before Launch</h3><p>New payment features run in test mode first. Real money only moves once the right approvals and security testing are complete.</p></li>
          <li class="card"><h3>Your data, your call</h3><p>We use your email address only to reply to you, and we'll delete it if you ask.</p></li>
        </ul>
      </div>
    </section>
    <section class="section" aria-labelledby="c-h">
      <div class="wrap"><div class="card band band-hero"><div><h2 id="c-h">Talk to us</h2><p>Questions about a product, partnering or licensing? Email <a href="mailto:${site.email}">${site.email}</a>.</p></div><div class="actions">${button({ label: "Email DALI AI Systems", href: `mailto:${site.email}` })}${button({ label: "Explore Book & Pay", href: "/products/book-and-pay/", kind: "secondary" })}</div></div></div>
    </section>`;
  return page({ title: "Company and legal | DALI AI Systems", description: "About DALI AI Systems, a software company in Oxford. Company details, ICO registration C2087435 and product policies.", path: "/company/", current: "/company/", body });
}

function notFound() {
  const body = `
    <section class="hero hero-product" aria-labelledby="hero-h">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="wrap">
        <p class="eyebrow">Page not found</p>
        <h1 id="hero-h">We couldn't find that page</h1>
        <p class="lead">It may have moved when we refreshed the site. These pages should help.</p>
        <div class="actions">${button({ label: "Go To The Homepage", href: "/" })}${button({ label: "See All Products", href: "/products/", kind: "secondary" })}</div>
      </div>
    </section>`;
  return page({ title: "Page not found | DALI AI Systems", description: "This page could not be found on the DALI AI Systems website. Visit the homepage or browse all DALI products.", path: "/404.html", current: "", body }).replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n  <meta name="viewport"');
}

/* ---------- generated CSS from data ---------- */
function generatedCss() {
  const nodes = products.filter((p) => p.ecosystem);
  const pos = nodes.map((p, i) => {
    const { x, y } = ecoPos(i, nodes.length);
    return `.eco-pos-${i}{left:${x}%;top:${y}%}`;
  });
  const n = site.flow.length;
  const cycle = n * 1.8;
  return `/* Generated by scripts/build.mjs from data/*.json. Do not edit by hand. */
@media (min-width: 900px) {
${pos.join("\n")}
}
.flow-step::before{animation:flow-pulse ${cycle}s ease-in-out infinite}
${site.flow.map((_, i) => `.flow-d${i}::before{animation-delay:${(i * 1.8).toFixed(1)}s}`).join("\n")}
@keyframes flow-pulse{0%{opacity:0}2%{opacity:1}${(100 / n - 1).toFixed(2)}%{opacity:1}${(100 / n + 1).toFixed(2)}%{opacity:0}100%{opacity:0}}
`;
}

/* ---------- write ---------- */
const outputs = {
  "index.html": home(),
  "products/index.html": productsIndex(),
  "pricing/index.html": pricingPage(),
  "company/index.html": companyPage(),
  "404.html": notFound(),
  "assets/generated.css": generatedCss()
};
for (const p of products) outputs[`products/${p.slug}/index.html`] = productPage(p);

/* Old or guessed addresses go to the closest relevant page, never just the homepage.
   GitHub Pages has no server redirects, so each is a small noindex page with a
   meta refresh, a canonical link and a plain link for anyone without refresh. */
const REDIRECTS = {
  "demo": [DEMO_URL, "the DALI PAY free demo"],
  "free-demo": [DEMO_URL, "the DALI PAY free demo"],
  "app": [APP_URL, "the DALI PAY app"],
  "pay": ["/products/dali-pay/", "DALI PAY"],
  "dali-pay": ["/products/dali-pay/", "DALI PAY"],
  "book-and-pay": ["/products/dali-book/", "DALI BOOK"],
  "intel": ["/products/dali-intel/", "DALI Intel"],
  "dali-intel": ["/products/dali-intel/", "DALI Intel"],
  "about": ["/company/", "Company and legal"],
  "contact": ["/company/", "Company and legal"],
  "privacy": ["/company/", "Company and legal"],
  "build-with-us": ["/#build-with-us", "Build With Us"]
};
for (const [from, [to, name]] of Object.entries(REDIRECTS)) {
  const abs = to.startsWith("http") ? to : site.url + to;
  outputs[`${from}/index.html`] = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<link rel="canonical" href="${esc(abs)}">
<title>Moved | DALI AI Systems</title>
<style>body{background:#05060b;color:#f3f5ff;font:16px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0}a{color:#2ee6d6}</style>
</head>
<body><p>This page has moved to <a href="${esc(to)}">${name}</a>.</p></body>
</html>
`;
}
const urls = ["/", "/products/", ...products.map(productUrl), "/pricing/", "/company/"];
outputs["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.url}${u}</loc></url>`).join("\n")}
</urlset>
`;

/* The published pages are maintained directly (owner-approved edits since 10 Dec 2026:
   DALI AI Systems Ltd, Trust and Secure removed, the roadmap exchange story, the footer
   line and the DALI wordmark). scripts/live-pages/ holds those published files, and the
   build writes them unchanged so it never reverts the live site. */
/* The Ask Albie 2.0 widget (albie-2/albie-widget.js) is added to the page template below; scripts/live-pages/ copies carry the same tags. */
for (const rel of Object.keys(outputs)) {
  const snap = join(root, "scripts/live-pages", rel);
  if (existsSync(snap)) outputs[rel] = readFileSync(snap, "utf8");
}

// Apply the central launch labels, including to maintained pages outside the normal build.
const launchGenerations = JSON.parse(readFileSync(join(root, "data/generations.json"), "utf8")).generations;
const launchFiles = [
  ...launchGenerations.map((g) => g.page.replace(/^\//, "") + "index.html"),
  "scripts/fragments/home-generations.html",
  ...Object.keys(outputs).filter((rel) => rel.endsWith(".html")).map((rel) => "scripts/live-pages/" + rel)
];
for (const rel of launchFiles) {
  const file = join(root, rel);
  if (!(rel in outputs) && existsSync(file)) {
    const content = readFileSync(file, "utf8");
    if (content.includes('class="dali-launch-pill"')) outputs[rel] = content;
  }
}
for (const rel of Object.keys(outputs)) {
  if (rel.endsWith(".html")) outputs[rel] = applyLaunchLabels(replaceLegacyLaunchLinks(outputs[rel]));
}

// Keep the reusable DALI Two card in sync with data/generations.json.
writeDaliTwoCardFragment();
outputs["scripts/fragments/dali-two-card.html"] = readFileSync(join(root, "scripts/fragments/dali-two-card.html"), "utf8");
for (const rel of ["products/dali-one/index.html", "products/dali-two/index.html", "products/dali-three/index.html", "scripts/fragments/dali-three-page.html"]) {
  if (!(rel in outputs) && existsSync(join(root, rel))) outputs[rel] = readFileSync(join(root, rel), "utf8");
}
for (const rel of Object.keys(outputs)) {
  if (rel.endsWith(".html")) outputs[rel] = applyDaliTwoCards(outputs[rel], rel);
}

let stale = [];
for (const [rel, content] of Object.entries(outputs)) {
  const file = join(root, rel);
  if (CHECK) {
    if (!existsSync(file) || readFileSync(file, "utf8") !== content) stale.push(rel);
    continue;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
if (CHECK) {
  if (stale.length) {
    console.error(`Out of date, run "node scripts/build.mjs": ${stale.join(", ")}`);
    process.exit(1);
  }
  console.log(`Build check passed: ${Object.keys(outputs).length} files up to date.`);
} else {
  console.log(`Built ${Object.keys(outputs).length} files.`);
}
