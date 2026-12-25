#!/usr/bin/env node
// Renders the www DALI Suite pricing from assets/dali-pricing.json: the Pricing page, and a plans section on each product page.
// Usage: node scripts/render-pricing.mjs   (writes the page and its scripts/live-pages mirror, so the two never drift)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { INTERVALS, TRIAL, WORDS, j, offer, pounds, perDayLabel, perDayPence, planDeal, root, saveOf, savingsNote, standalone } from "./pricing-lib.mjs";

const d = (t) => t.replace(/\bDALI\b/g, '<span class="dali-mark">DALI</span>');
const EXT = '<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const START = "https://pay.dali-ai.co.uk/connect/rooms";
const D = d("DALI");
const n = j.products.length;
const P = j.suitePence;
const MEM = j.suiteName;

const rows = (pence) =>
  '<ul class="plan-rows">' +
  INTERVALS.map((i) => '<li class="plan-row' + (i === "year" ? " plan-row-best" : "") + '"><span class="plan-row-name">' + WORDS[i].name + (i === "year" ? ' <em class="best-value">Best Value</em>' : "") + '</span><span class="plan-row-price"><strong class="num">' + pounds(pence[i]) + "</strong> " + WORDS[i].per + "</span><span class=\"per-day-pill\">" + perDayLabel(pence[i], i) + "</span></li>").join("") +
  "</ul>" + '<p class="tier-annual plan-note plan-savings">' + savingsNote(pence) + "</p>";
const cta = (href, label) => '<span class="pill badge-live-now">LIVE NOW</span><a class="btn btn-block btn-start-free" href="' + href + '" rel="noopener"><span>' + label + "</span>" + EXT + "</a>";
const allowList = (p) => '<ul class="plan-rows plan-rows-hub plan-allow">' + p.allowances.map((a) => '<li class="plan-row"><span class="plan-row-name">' + a + "</span></li>").join("") + "</ul>";

const HUB_FEATURES = [
  ["Find Each Other", "Designed to help customers discover businesses that use " + D + " apps."],
  ["Stay In Touch", "Designed to link with " + D + " CONNECT, so conversations and enquiries stay in one place."],
  ["Connected To Bookings", "Designed to sit beside " + D + " BOOK, so finding a business can lead to booking one."],
];
function communityCard() {
  const c = j.community;
  return '<li class="card tier plan-card" id="plan-community" data-plan="community"><h3>' + d(c.name) + '</h3><p class="tier-trial"><span class="pill pill-trial">Free</span></p><p>' + c.summary + '</p>' +
    '<ul class="plan-rows plan-rows-hub">' + HUB_FEATURES.map((f) => '<li class="plan-row"><span class="plan-row-name">' + f[0] + '</span><span class="plan-row-note">' + f[1] + '</span></li>').join("") + '</ul>' +
    '<p class="tier-price"><span class="num">Free</span> <span>No Card Needed</span></p>' +
    '<span class="pill badge-live-now">LIVE NOW</span>' +
    '<a class="btn btn-block btn-start-free" href="' + j.community.href + '"><span>Visit The Community Hub</span>' + EXT + '</a></li>';
}
function suiteCard() {
  return '<li class="card tier plan-card plan-popular" id="plan-suite" data-plan="suite"><h3>' + d(MEM) + '</h3><p class="tier-trial"><span class="pill pill-trial">' + TRIAL + "</span></p><p>All " + n + " products in one plan: " + j.products.map((p) => d(p.name)).join(", ") + ". One sign in through " + D + " ID.</p>" + rows(P) +
    '<p class="fine">' + j.fairUse.line + "</p>" + cta(START, "Start Your 3 Day Free Trial") + "</li>";
}
function whatYouGet() {
  return '<ul class="tiers tiers-included">' + j.products.map((p) => '<li class="card tier plan-card plan-included" id="inc-' + p.key + '" data-plan="inc-' + p.key + '"><h3>' + d(p.name) + '</h3><p>' + p.summary + "</p>" + allowList(p) + '<p class="fine"><a href="' + p.page + '">About ' + d(p.name) + "</a></p></li>").join("") + "</ul>" +
    '<div class="card fair-use" id="fair-use"><p class="fair-use-line"><strong>' + j.fairUse.line + "</strong></p><p class=\"fine\">" + j.fairUse.note + "</p></div>";
}
const sechead = (eyebrow, id, h, lead) => '        <div class="section-head">\n        <p class="eyebrow">' + eyebrow + '</p>\n        <h2 id="' + id + '">' + h + '</h2>\n        <p class="lead">' + lead + "</p>\n      </div>\n";
const sec = (attrs, inner) => "    <section " + attrs + '>\n      <div class="wrap">\n' + inner + "\n      </div>\n    </section>\n";

// Plans showcase: one thing at a time, cycling on repeat: the Suite, then each product it includes with its allowance, then the free Hub (assets/dali-showcase.css and .js).
const SHOW = [
  { key: "suite", name: MEM, kicker: "One Package", tag: "All " + n + " products in one plan, with one sign in.", pence: P, rail: "Suite", href: "#plan-suite", cta: "See The Plan" },
  ...j.products.map((p) => ({ key: p.key, name: p.name, kicker: "Included In The Suite", tag: p.summary, allow: p.allowances, rail: p.name.replace("DALI ", ""), href: "#inc-" + p.key, cta: "See What You Get" })),
  { key: "community", name: j.community.name, kicker: "Free To Use", tag: j.community.summary, free: true, rail: "Hub", href: "#plan-community", cta: "See This Plan" },
];
function showSlide(x, i) {
  const tiles = x.free
    ? HUB_FEATURES.map((f) => '<li class="sc-tile sc-tile-hub"><span class="sc-tile-name">' + f[0] + "</span></li>").join("")
    : x.allow
      ? x.allow.map((a) => '<li class="sc-tile sc-tile-allow"><span class="sc-tile-name">' + a + "</span></li>").join("")
      : INTERVALS.map((iv) => '<li class="sc-tile' + (iv === "year" ? " sc-tile-best" : "") + '"><span class="sc-tile-name">' + WORDS[iv].name + (iv === "year" ? ' <em class="best-value">Best Value</em>' : "") + '</span><span class="sc-tile-price"><strong class="num">' + pounds(x.pence[iv]) + "</strong> " + WORDS[iv].per + "</span></li>").join("");
  const price = x.free
    ? '<p class="sc-price"><strong class="num">Free</strong><span class="sc-per">No Card Needed</span></p><p class="sc-pills"><span class="pill pill-trial badge-live-now">LIVE NOW</span></p>'
    : x.allow
      ? '<p class="sc-price sc-price-in"><span class="from-label">Included From</span><strong class="num">' + pounds(P.week) + '</strong><span class="sc-per">a week</span></p><p class="sc-pills"><span class="per-day-pill">' + perDayLabel(P.week, "week") + '</span><span class="pill pill-trial">' + TRIAL + "</span></p>"
      : '<p class="sc-price"><strong class="num">' + pounds(x.pence.week) + '</strong><span class="sc-per">a week</span></p><p class="sc-pills"><span class="per-day-pill">' + perDayLabel(x.pence.week, "week") + '</span><span class="pill pill-trial">' + TRIAL + "</span></p>";
  return '<div class="sc-slide' + (i === 0 ? " is-active" : "") + '" id="sc-' + x.key + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + SHOW.length + '"><div class="sc-copy"><p class="sc-kicker">' + x.kicker + '</p><h3 class="sc-name">' + d(x.name) + '</h3><p class="sc-tag">' + x.tag + "</p>" + price + '<a class="btn btn-start-free sc-cta" href="' + x.href + '"><span>' + x.cta + "</span>" + EXT + '</a></div><ul class="sc-tiles">' + tiles + "</ul></div>";
}
const ARROW = (dd) => '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="' + dd + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const showcase = '<section class="section section-tight showcase" id="showcase" aria-roledescription="carousel" aria-label="DALI Suite Showcase">\n      <div class="wrap">\n' +
  sechead("The Suite", "sc-h", "See What's In The " + D + " Suite", "One package, shown one product at a time with what each one gives you. Pick one with the bars, or watch them go round.") +
  '        <div class="sc-stage"><div class="sc-inner"><div class="sc-aura" aria-hidden="true"></div><div class="sc-spot" aria-hidden="true"></div><div class="sc-slides">' + SHOW.map(showSlide).join("") + "</div></div></div>\n" +
  '        <div class="sc-controls" role="group" aria-label="Showcase controls"><button type="button" class="sc-arrow sc-prev" aria-label="Previous Slide">' + ARROW("M15 5l-7 7 7 7") + "</button>" +
  '<div class="sc-rail">' + SHOW.map((x, i) => '<button type="button" class="sc-chip' + (i === 0 ? " is-active" : "") + '" aria-label="Show ' + x.name + '"' + (i === 0 ? ' aria-current="true"' : "") + '><span class="sc-chip-label">' + x.rail + '</span><span class="sc-bar"></span></button>').join("") + "</div>" +
  '<button type="button" class="sc-arrow sc-next" aria-label="Next Slide">' + ARROW("M9 5l7 7-7 7") + "</button>" +
  '<button type="button" class="sc-pause" aria-pressed="false" aria-label="Pause The Showcase"><svg class="sc-i-pause" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><svg class="sc-i-play" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg></button></div>\n' +
  '        <p class="sr-only sc-live" aria-live="polite"></p>\n      </div>\n    </section>\n';

// Newcomer offer (owner, 15 Dec 2026): what each product costs on its own, the total, then the Suite as the hook, shown big as a daily rate. Static markup, no checkout: the button goes to DALI PAY.
function offerSection() {
  // Owner, 21 Dec 2026 (t579u, t580u): each row shows the product's own weekly price, with its monthly and yearly prices underneath where the product has them.
  const byKey = Object.fromEntries(j.products.map((p) => [p.key, p]));
  const rowPrices = (x) => {
    const p = byKey[x.key];
    const more = p.standaloneMonthPence && p.standaloneYearPence ? '<span class="offer-link-more">' + pounds(p.standaloneMonthPence) + " a month, " + pounds(p.standaloneYearPence) + " a year</span>" : "";
    return '<span class="offer-link-week"><strong class="num">' + pounds(x.week) + '</strong> a week</span>' + more;
  };
  const list = standalone.map((x) => '<li class="offer-item"><span class="offer-name">' + d(x.name) + (x.key === "connect" ? '<small class="offer-where">In The Community Hub</small>' : "") + '</span><a class="text-link offer-link" href="' + "/products/dali-" + x.key + "/" + (x.key === "pay" ? "#fees" : "#plans") + '">' + rowPrices(x) + '</a></li>').join("");
  return '    <section class="section section-tight offer" id="membership" aria-labelledby="offer-h">\n      <div class="wrap">\n        <div class="offer-card">\n          <div class="offer-glow" aria-hidden="true"></div>\n' +
    '          <p class="offer-badge">Newcomer Offer</p>\n' +
    '          <h2 id="offer-h">All Of ' + D + ' For Just ' + offer.memberDay + 'p A Day</h2>\n' +
    '          <p class="offer-lead">Bought on their own, they come to ' + pounds(offer.total) + ' a week. Newcomers get all of them in the ' + D + ' Suite.</p>\n' +
    '          <p class="offer-kicker">On Their Own</p>\n          <ul class="offer-list">' + list + '</ul>\n' +
    '          <p class="offer-total"><span class="offer-total-label">If Bought Separately</span><span class="offer-total-nums"><s>' + pounds(offer.total) + ' a week</s><em>' + offer.totalDay.toString().replace(/^(\d)(\d\d)$/, "£$1.$2") + ' a day</em></span></p>\n' +
    '          <div class="offer-hook" id="plan-suite">\n            <span class="offer-sticker" aria-hidden="true"><b>' + offer.savePercent + '%</b><i>Off</i></span>\n' +
    '            <p class="offer-now">' + D + ' Suite, Newcomer Price</p>\n' +
    '            <p class="offer-big"><span class="offer-just">Just</span><strong>' + offer.memberDay + 'p</strong><span class="offer-adday">a day</span></p>\n' +
    '            <p class="offer-week"><strong>' + pounds(P.week) + '</strong> a week, with all ' + n + ' products included</p>\n' +
    '            <p class="offer-billed">Billed Weekly</p>\n' +
    '            <p class="offer-save"><span>You Save ' + pounds(offer.saveWeek) + ' A Week</span><span>About ' + offer.savePercent + '% Off</span></p>\n' +
    '            <p class="offer-trial"><span class="pill pill-trial">' + TRIAL + '</span></p>\n' +
    '            <a class="btn btn-block btn-start-free offer-cta" href="' + START + '" rel="noopener"><span>Start Your 3 Day Free Trial</span>' + EXT + '</a>\n' +
    '            <p class="offer-fine">Start it in ' + D + ' PAY. There is one 3 Day Free Trial for all new registered customers, with all ' + D + ' services included, within usage allowances. Card details are taken at the start as financial verification. Cancel whenever you like.</p>\n          </div>\n' +
    '          <div class="offer-plans"><p class="offer-kicker">Or Choose How You Pay</p>' + planBoxes() + '<p class="fine">' + j.fairUse.line + '</p></div>\n' +
    '        </div>\n      </div>\n    </section>\n';
}
// Plan options (owner, 15 Dec 2026, t380u): Weekly, Monthly and Yearly each get the big per-day figure of the 86p hook box, the plan price and how it is billed.
const BILLED = { week: "Billed Weekly", month: "Billed Monthly", year: "Billed Yearly" };
function planBoxes() {
  return '<ul class="op-grid">' + INTERVALS.map((i) => '<li class="op-box op-' + i + '">' +
    '<p class="op-name">' + WORDS[i].name + (i === "year" ? ' <em class="best-value">Best Value</em>' : "") + "</p>" +
    '<p class="op-big"><span class="op-just">Just</span><strong>' + perDayPence(P[i], i) + 'p</strong><span class="op-adday">a day</span></p>' +
    '<p class="op-sep"><span class="op-sep-label">If Bought Separately</span><s>' + pounds(planDeal[i].separate) + " " + WORDS[i].per + "</s></p>" +
    '<p class="op-price"><strong>' + pounds(P[i]) + "</strong> " + WORDS[i].per + "</p>" +
    '<p class="op-billed">' + BILLED[i] + "</p>" +
    '<p class="op-deal"><span class="op-off">' + planDeal[i].percent + '% Off</span><span class="op-save">You Save ' + pounds(planDeal[i].save) + '</span></p>' +
    '<p class="op-trial"><span class="pill pill-trial">' + TRIAL + "</span></p>" +
    '<a class="btn btn-block btn-start-free op-cta" href="' + START + '" rel="noopener"><span>Start Your 3 Day Free Trial</span>' + EXT + "</a></li>").join("") + "</ul>" +
    '<p class="tier-annual plan-note plan-savings">' + savingsNote(P) + "</p>";
}
const FEES = D + " takes no fee from your payments. Card processing is separate: you pay Stripe's own card fee, from 1.5% plus 20p for a standard UK card, and it is never part of these plan prices.";

// Products on their own (owner prices, 16 Dec 2026 10:34): PAY, BOOK, INVOICE and INTEL at £3.99 a week, £9.99 a month or £69.99 a year; SuperChat £1.99 a week.
function soloPrices(p) {
  if (!p.standaloneMonthPence) return '<ul class="plan-rows plan-rows-hub"><li class="plan-row"><span class="plan-row-name">Weekly</span><span class="plan-row-note"><strong class="num">' + pounds(p.standalonePence) + '</strong> a week</span></li></ul>';
  const w52 = p.standalonePence * 52;
  const mPct = Math.round(((w52 / 12) - p.standaloneMonthPence) / (w52 / 12) * 100);
  const yPct = Math.round((w52 - p.standaloneYearPence) / w52 * 100);
  return '<ul class="plan-rows plan-rows-hub">' +
    '<li class="plan-row"><span class="plan-row-name">Weekly</span><span class="plan-row-note"><strong class="num">' + pounds(p.standalonePence) + '</strong> a week</span></li>' +
    '<li class="plan-row"><span class="plan-row-name">Monthly</span><span class="plan-row-note"><strong class="num">' + pounds(p.standaloneMonthPence) + '</strong> a month <em class="solo-save">Save ' + mPct + '% Against Weekly</em></span></li>' +
    '<li class="plan-row plan-row-best"><span class="plan-row-name">Yearly <em class="best-value">Best Value</em></span><span class="plan-row-note"><strong class="num">' + pounds(p.standaloneYearPence) + '</strong> a year <em class="solo-save">Save ' + yPct + '% Against Weekly</em></span></li>' +
    '</ul>';
}
function onTheirOwn() {
  return '<ul class="tiers tiers-included solo-grid solo-links">' + j.products.map((p) => '<li class="card tier plan-card solo-card solo-link" id="solo-' + p.key + '"><h3>' + d(p.name) + (p.key === "connect" ? ' <small class="offer-where">In The Community Hub</small>' : "") + '</h3><p class="tier-trial"><span class="pill pill-trial">' + TRIAL + '</span></p><p class="fine">' + (p.standaloneMonthPence ? "Weekly, monthly or yearly, on its own." : "Weekly, on its own.") + '</p><a class="btn btn-block btn-secondary" href="' + p.page + (p.key === "pay" ? "#fees" : "#plans") + '"><span>See ' + d(p.name) + ' Pricing</span></a></li>').join("") + '</ul>';
}
const soloSection = sec('class="section section-tight" id="on-their-own" aria-labelledby="solo-h"', sechead("On Their Own", "solo-h", "Buy One Product On Its Own", "Prefer just one product? Each product has its own pricing page, with a " + TRIAL + ".") + "        " + onTheirOwn());
const pricingMain = '<main id="main">\n\n    <section class="hero hero-product" aria-labelledby="hero-h">\n      <div class="hero-glow" aria-hidden="true"></div>\n      <div class="wrap">\n        <p class="eyebrow">Pricing</p>\n        <h1 id="hero-h">One Suite. All Of ' + D + ".</h1>\n        <p class=\"lead\">" + D + " is sold as one package, the " + D + " Suite, with a " + TRIAL + ". It includes " + j.products.map((p) => D + " " + p.name.replace("DALI ", "")).join(", ").replace(/, ([^,]*)$/, " and $1") + ". Choose " + pounds(P.week) + " a week, " + pounds(P.month) + " a month or " + pounds(P.year) + " a year. The " + D + " Community Hub is free. The DALI Suite is available now, with a 3 Day Free Trial, and you start it in DALI PAY. See <a href=\"/company/#why-dali\">Why DALI</a> for how we compare.</p>\n      </div>\n    </section>\n" + offerSection() + showcase + soloSection +
  sec('class="section" id="what-you-get" aria-labelledby="wyg-h"', sechead("What You Get", "wyg-h", "What You Get", "Each product has a monthly fair use allowance, shown here plainly so you know what is included.") + "        " + whatYouGet()) +
  sec('class="section section-tight" id="community" aria-labelledby="hub-h"', sechead("Always Free", "hub-h", "The " + D + " Community Hub Is Free", "No card needed, and it stays free whether or not you take the Suite.") + '        <ul class="tiers tiers-one">' + communityCard() + "</ul>") +
  sec('class="section section-tight" id="card-fees" aria-labelledby="fees-h"', sechead("Card Processing", "fees-h", "Card Fees Are Separate", FEES + " Personal payment requests are free.") + '        <div class="card tier-notes"><p class="fine">Plan prices above are what you pay ' + D + ". Stripe's card fee is taken from the card payments your customers make to you, and is shown before you take a payment. " + D + " AI Systems is not VAT registered, so no VAT is added. Business plans are not available in the iPhone app.</p>" +
    '<a class="btn btn-secondary" href="https://pay.dali-ai.co.uk/pricing" rel="noopener"><span>Open The Cost Calculator</span>' + EXT + "</a></div>") +
  sec('class="section" aria-labelledby="ent-h"', '        <div class="card band">\n          <div><h2 id="ent-h">Larger Organisation?</h2><p>' + D + " Enterprise licensing is a future product. Tell us what you need and we'll be in touch when terms are ready.</p></div>\n          <div class=\"actions\"><a class=\"btn btn-secondary\" href=\"mailto:support@dali-ai.co.uk?subject=DALI%20Enterprise%20licensing\"><span>Email Us About Licensing</span></a></div>\n        </div>") +
  "  </main>";
const PRICING_DESC = "The DALI Suite includes DALI PAY, BOOK, INVOICE, INTEL and SuperChat with a " + TRIAL + ", from " + pounds(P.week) + " a week, " + pounds(P.month) + " a month or " + pounds(P.year) + " a year. The DALI Community Hub is free.";

const S = "<!--dali-plans:start-->", E = "<!--dali-plans:end-->";
function soloCard(p) {
  return '<li class="card tier plan-card solo-card" id="solo-' + p.key + '" data-plan="solo-' + p.key + '"><h3>' + d(p.name) + ' On Its Own</h3><p class="tier-trial"><span class="pill pill-trial">' + TRIAL + "</span></p>" + soloPrices(p) +
    '<p class="fine">Or get it with the other products in the ' + d(MEM) + ".</p></li>";
}
function productBlock(p) {
  const extra = p.key === "pay" ? '        <p class="lead">' + FEES + " Personal requests are free.</p>\n" : "";
  const card = '<li class="card tier plan-card plan-popular" id="plan-' + p.key + '" data-plan="' + p.key + '"><h3>Included In ' + d(MEM) + '</h3><p class="tier-trial"><span class="pill pill-trial">' + TRIAL + "</span></p><p>" + d(p.name) + " comes with the " + D + " Suite, alongside " + (n - 1) + " more products. Here is what you get with " + d(p.name) + ".</p>" + allowList(p) +
    '<p class="fine">' + pounds(P.week) + " a week, " + pounds(P.month) + " a month or " + pounds(P.year) + " a year. Bought on their own, they come to " + pounds(offer.total) + " a week. " + j.fairUse.line + '</p><span class="pill badge-live-now">LIVE NOW</span><a class="btn btn-block btn-start-free" href="/pricing/"><span>See The ' + D + " Suite</span></a></li>";
  return S + "\n" + sec('class="section" id="' + (p.key === "pay" ? "fees" : "plans") + '" aria-labelledby="plans-h"',
    sechead("Pricing", "plans-h", d(p.name) + " Pricing", "Buy " + d(p.name) + " on its own, or get it with the other products in the " + D + " Suite. Each comes with a " + TRIAL + ". Weekly, monthly or yearly, and cancel whenever you like. " + (p.key === "pay" ? FEES : "Card processing, where it applies, is separate from the plan price.")) +
    '        <ul class="tiers tiers-two product-plans">' + soloCard(p) + card + "</ul>\n        <p class=\"fine\">Allowances are monthly fair use limits. <a href=\"/pricing/\">See All Of What You Get</a>. " + D + " AI Systems is not VAT registered, so no VAT is added.</p>") + E;
}
function inject(t, block, isPay) {
  const re = new RegExp(S.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&") + "[\\s\\S]*?" + E.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"));
  if (re.test(t)) return t.replace(re, () => block);
  if (isPay) { const f = /<section class="section" id="fees"[\s\S]*?<\/section>\s*/; if (f.test(t)) return t.replace(f, () => block + "\n"); }
  const rel = '<section class="section" aria-labelledby="rel-h">';
  if (t.includes(rel)) return t.replace(rel, () => block + "\n\n    " + rel);
  return t.replace("</main>", () => block + "\n  </main>");
}

for (const base of ["", "scripts/live-pages/"]) {
  const pf = join(root, base + "pricing/index.html");
  if (existsSync(pf)) {
    let t = readFileSync(pf, "utf8");
    t = t.replace(/<main id="main">[\s\S]*<\/main>/, () => pricingMain);
    t = t.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, (m, a) => a + PRICING_DESC + '"');
    if (!t.includes("dali-pricing.css")) t = t.replace('<link rel="stylesheet" href="/assets/dali-mark.css">', '<link rel="stylesheet" href="/assets/dali-mark.css">\n<link rel="stylesheet" href="/assets/dali-pricing.css">');
    if (!t.includes("dali-showcase.css")) t = t.replace('<link rel="stylesheet" href="/assets/dali-pricing.css">', '<link rel="stylesheet" href="/assets/dali-pricing.css">\n<link rel="stylesheet" href="/assets/dali-showcase.css">');
    if (!t.includes("dali-showcase.js")) t = t.replace('<script src="/assets/dali-pricing-fx.js" defer><\/script>', '<script src="/assets/dali-pricing-fx.js" defer><\/script>\n<script src="/assets/dali-showcase.js" defer><\/script>');
    writeFileSync(pf, t);
  }
  for (const p of j.products) {
    const f = join(root, base + "products/dali-" + p.key + "/index.html");
    if (!existsSync(f)) continue;
    let t = readFileSync(f, "utf8");
    t = inject(t, productBlock(p), p.key === "pay");
    if (p.key === "pay") t = t.replace(/with a 3 Day Free Trial, then starting from £[0-9.]+ a week\./, "included in the " + MEM + ", with a " + TRIAL + ", then " + pounds(P.week) + " a week.").replace(/with a 3 Day Free Trial, then £2\.99 a week\./, "included in the " + MEM + ", with a " + TRIAL + ", then " + pounds(P.week) + " a week.").replace(/with plans from £[0-9.]+ a week\./, "included in the " + MEM + ", with a " + TRIAL + ", then " + pounds(P.week) + " a week.");
    if (!t.includes("dali-pricing.css")) t = t.replace('<link rel="stylesheet" href="/assets/dali-mark.css">', '<link rel="stylesheet" href="/assets/dali-mark.css">\n<link rel="stylesheet" href="/assets/dali-pricing.css">');
    writeFileSync(f, t);
  }
}
console.log("Pricing page and product plans rendered from assets/dali-pricing.json. Suite yearly saving " + saveOf(P).vsMonths.percent + "% against monthly, " + saveOf(P).vsWeeks.percent + "% against weekly.");
