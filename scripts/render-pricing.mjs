#!/usr/bin/env node
// Renders the www pricing page main content from assets/dali-pricing.json (generated from the PAY catalogue.ts).
// Usage: node scripts/render-pricing.mjs   (writes pricing/index.html and scripts/live-pages/pricing/index.html)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const j = JSON.parse(readFileSync(join(root, "assets/dali-pricing.json"), "utf8"));
const gbp = (n) => { const p = Math.round(n * 100); return "£" + (p / 100).toLocaleString("en-GB", { minimumFractionDigits: p % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }); };
const d = (t) => t.replace(/\bDALI\b/g, '<span class="dali-mark">DALI</span>');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const num = (n) => n.toLocaleString("en-GB");
const EXT = '<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW = '<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TICK = '<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const START = "https://pay.dali-ai.co.uk/register";
const tiers = j.tiers.filter((t) => t !== "free" && t !== "bespoke");
const prods = Object.keys(j.products);
const a = j.allowances;
const D = d("DALI");

const forWho = {
  free: "To try the whole ecosystem with limited access and no card.",
  essential: "For a new business that wants the basics connected.",
  professional: "For a busy business that wants more room in each product.",
  business: "For growing teams that share the work across staff and locations.",
  scale: "For high volume businesses that want the most room to grow.",
};
const plural = (n, one, many) => num(n) + " " + (n === 1 ? one : many);

function card(t) {
  if (t === "free") {
    return '<li class="card tier plan-card" data-plan="free"><h3>' + d("DALI Free") + '</h3><p class="tier-price"><span class="num">£0</span> <span>a month</span></p><p class="tier-annual">No card needed</p><p class="tier-body">' + forWho.free + '</p><ul class="tier-features"><li>Starter access to ' + D + " PAY, Book, Invoice, Connect and Intel</li><li>" + plural(a.free.intelAiReports, "AI report", "AI reports") + " and " + plural(a.free.aiCredits, "AI credit", "AI credits") + " a month</li><li>Bookings, invoices and payments are unlimited</li></ul>" +
      '<a class="btn btn-block btn-start-free" href="' + START + '" rel="noopener"><span>Start Free</span>' + EXT + "</a></li>";
  }
  if (t === "bespoke") {
    return '<li class="card tier plan-card plan-bespoke" data-plan="bespoke"><h3>' + d("DALI Bespoke") + '</h3><p class="tier-price tier-price-text"><span class="num">Privately Quoted</span> <span>by application only</span></p><p class="tier-annual">For those who expect more</p><p class="tier-body">Technology shaped around the way you work, with direct access to the founder.</p><ul class="tier-features"><li>A personalised, higher touch service</li><li>Strictly limited membership</li></ul><span class="pill pill-approval">Available After Approval</span>' +
      '<a class="btn btn-secondary btn-block" href="mailto:support@dali-ai.co.uk?subject=DALI%20Bespoke"><span>Ask About ' + D + " Bespoke</span>" + ARROW + "</a></li>";
  }
  const m = j.membership[t], s = j.savings[t], x = a[t];
  return '<li class="card tier plan-card' + (t === "professional" ? " plan-popular" : "") + '" data-plan="' + t + '">' + (t === "professional" ? '<span class="popular-badge">Highest Saving</span>' : "") + '<h3>' + d("DALI " + cap(t)) + '</h3><p class="tier-price"><span class="num price-count" data-count="' + m.priceGBP + '">' + gbp(m.priceGBP) + '</span> <span>a month</span></p><p class="tier-annual save-badge">Save ' + gbp(s.monthlySavingGBP) + " a month, " + gbp(s.annualSavingGBP) + ' a year</p><p class="tier-body">' + forWho[t] + '</p><ul class="tier-features"><li>' + cap(t) + " level in " + D + " PAY, Book, Invoice, Connect and Intel</li><li>" + num(x.intelAiReports) + " AI reports and " + num(x.smsReminders) + " SMS reminders a month</li><li>" + plural(x.staffSeats, "staff seat", "staff seats") + " and " + plural(x.locations, "location", "locations") + "</li></ul>" +
    '<span class="pill pill-early">Paid Checkout In Development</span><a class="btn btn-block btn-start-free" href="' + START + '" rel="noopener"><span>Start Free</span>' + EXT + "</a></li>";
}

const head = (items) => "<tr>" + items.map((h) => '<th scope="col">' + h + "</th>").join("") + "</tr>";
const memberTable = '<div class="table-wrap"><table class="fee-table price-table"><caption>' + D + " Membership Savings Against Buying Separately</caption><thead>" + head(["Level", "Five Products Separately", D, "Monthly Saving", "Annual Saving", "Saving"]) + "</thead><tbody>" +
  tiers.map((t) => { const s = j.savings[t]; return "<tr><td>" + cap(t) + '</td><td class="num">' + gbp(s.equivalentGBP) + '</td><td class="num">' + gbp(s.membershipGBP) + '</td><td class="num save-fig">' + gbp(s.monthlySavingGBP) + '</td><td class="num save-fig">' + gbp(s.annualSavingGBP) + '</td><td class="num save-fig">' + s.percentSaving + "%</td></tr>"; }).join("") +
  "</tbody></table></div>";
const productTable = '<div class="table-wrap"><table class="fee-table price-table"><caption>Single Product Prices, Monthly For One User</caption><thead>' + head(["Product", "Free", ...tiers.map(cap)]) + "</thead><tbody>" +
  prods.map((p) => "<tr><td>" + d(j.productNames[p]) + '</td><td class="num">£0</td>' + tiers.map((t) => '<td class="num">' + gbp(j.products[p][t].priceGBP) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
const allowanceRows = Object.keys(j.allowanceLabels).map((k) => "<tr><td>" + d(j.allowanceLabels[k]) + "</td>" + ["free", ...tiers].map((t) => '<td class="num">' + num(a[t][k]) + "</td>").join("") + "</tr>").join("");
const allowanceTable = '<div class="table-wrap"><table class="fee-table price-table"><caption>Included Each Month, By Level</caption><thead>' + head(["Included", "Free", ...tiers.map(cap)]) + "</thead><tbody>" + allowanceRows + "</tbody></table></div>";
const packs = '<ul class="ticks">' + j.creditPacks.map((p) => "<li>" + TICK + d(p.label) + ": " + gbp(p.priceGBP) + "</li>").join("") + "</ul>";

const sec = (attrs, inner) => "    <section " + attrs + '>\n      <div class="wrap' + (attrs.includes("allowances") || attrs.includes("dali-pay") ? " split" : "") + '">\n' + inner + "\n      </div>\n    </section>\n";
const sechead = (eyebrow, id, h, lead) => '        <div class="section-head">\n        <p class="eyebrow">' + eyebrow + '</p>\n        <h2 id="' + id + '">' + h + '</h2>\n        <p class="lead">' + lead + "</p>\n      </div>\n";

const L = j.payLadder;
const payCard = (p) => '<li class="card tier plan-card' + (p.key === "professional" ? " plan-popular" : "") + '" data-plan="pay-' + p.key + '"><h3>' + D + " PAY " + p.name + '</h3><p class="tier-price"><span class="num">' + gbp(p.monthGBP) + '</span> <span>a month</span></p><p class="tier-annual">or ' + gbp(p.weekGBP) + " a week, or " + gbp(p.yearGBP) + ' a year</p><ul class="tier-features"><li>No ' + D + " fee on payments</li><li>" + (p.includesConnect ? D + " Connect membership included" : D + " Connect membership is " + gbp(L.connectWeeklyGBP) + " a week extra") + "</li></ul>" +
  '<span class="pill pill-early">Paid Checkout In Development</span><a class="btn btn-block btn-start-free" href="' + START + '" rel="noopener"><span>Start Free</span>' + EXT + "</a></li>";
const payFree = '<li class="card tier plan-card" data-plan="pay-free"><h3>' + D + ' PAY Free</h3><p class="tier-price"><span class="num">£0</span> <span>a month</span></p><p class="tier-annual">No card needed</p><ul class="tier-features"><li>No ' + D + " fee on payments</li><li>Stripe's own card fee applies</li></ul>" +
  '<a class="btn btn-block btn-start-free" href="' + START + '" rel="noopener"><span>Start Free</span>' + EXT + "</a></li>";
const feeSection = sec('class="section section-tight" id="dali-pay" aria-labelledby="dp-h"',
  sechead(D + " PAY Plans", "dp-h", L.headline, D + " takes no fee from your payments. You pay Stripe's own card fee, from 1.5% plus 20p for a standard UK card, and a plan. Pay weekly, monthly or yearly, and cancel when you like. Monthly prices are shown first.") +
  '        <ul class="tiers">' + payFree + L.plans.map(payCard).join("") + '</ul>\n        <p class="fine">You start on the Free plan and can choose a paid plan later. Business plans are not available in the iPhone app.</p>\n          <a class="btn btn-secondary" href="https://pay.dali-ai.co.uk/pricing" rel="noopener"><span>Open The Cost Calculator</span>' + EXT + "</a>");

const intel = sec('class="section" id="dali-intel" aria-labelledby="di-h"',
  '        <div class="card band">\n          <div>\n            <p class="eyebrow">' + D + ' Intel <span class="chip chip-live"><span class="chip-dot" aria-hidden="true"></span>Available Now</span></p>\n            <h2 id="di-h">Start Free, Subscribe To Run Checks</h2>\n            <p>Create an account and add the pages you want to watch without paying. Checking pages, reports, exports and the 7 day digest need a paid subscription, shown in the app before you subscribe.</p>\n          </div>\n          <div class="actions"><a class="btn btn-primary" href="https://app.dali-ai.co.uk/register" rel="noopener"><span>Create A <span class="dali-mark dali-mark--on-btn">DALI</span> Intel Account</span>' + EXT + "</a></div>\n        </div>");
const ent = sec('class="section" aria-labelledby="ent-h"',
  '        <div class="card band">\n          <div><h2 id="ent-h">Larger Organisation?</h2><p>' + D + " Enterprise licensing is a future product. Tell us what you need and we'll be in touch when terms are ready.</p></div>\n          <div class=\"actions\"><a class=\"btn btn-secondary\" href=\"mailto:Support@dali-ai.co.uk?subject=DALI%20Enterprise%20licensing\"><span>Email Us About Licensing</span>" + ARROW + "</a></div>\n        </div>");

const main = '<main id="main">\n\n    <section class="hero hero-product" aria-labelledby="hero-h">\n      <div class="hero-glow" aria-hidden="true"></div>\n      <div class="wrap">\n        <p class="eyebrow">Pricing</p>\n        <h1 id="hero-h">Clear Prices, One Connected Ecosystem</h1>\n        <p class="lead">One account, one subscription and the whole ' + D + " ecosystem at a better price than buying each product alone. Or start with " + D + " PAY " + L.headline.toLowerCase() + ". " + D + " takes no fee from your payments. Paid checkout is In Development, so nobody is charged yet, and you will see the final price before you pay.</p>\n      </div>\n    </section>\n" +
  feeSection +
  sec('class="section section-tight" id="membership" aria-labelledby="mem-h"',
    sechead(D + " Membership", "mem-h", "The Whole Ecosystem In One Membership", D + " PAY, Book, Invoice, Connect and Intel at the same level, with one sign in through " + D + " ID and one monthly charge. Prices are monthly for one user.") +
    '        <ul class="tiers">' + ["free", ...tiers, "bespoke"].map(card).join("") + '</ul>\n      <div class="card tier-notes">' + memberTable + '<p class="fine">Compared with buying ' + D + " PAY, Book, Invoice, Connect and Intel separately at the same level.</p></div>") +
  sec('class="section" id="products" aria-labelledby="prod-h"',
    sechead("Single Products", "prod-h", "Prefer Just One Product", "Each product has a Free level. Move up when you need more, or switch to " + D + " and add the rest of the ecosystem for the difference. " + D + " PAY has three paid plans, so at the Scale level it is the Business plan. " + D + " Bespoke is also available for a single product, privately quoted.") +
    '        <div class="card">' + productTable + "</div>") +
  sec('class="section" id="allowances" aria-labelledby="fair-h"',
    sechead("Fair Use", "fair-h", "Unlimited Where It Counts", "Bookings, invoices and payments are unlimited on all plans. Only the few things that cost us real money each time they run have a generous monthly allowance. Need more? Top up with an optional pack, shown before you buy. Packs are In Development.") +
    '        <div class="card">' + allowanceTable + '<h3 class="tier-fee">Optional Top-Up Packs</h3>' + packs + "</div>") +
  intel + ent +
  sec('class="section section-tight" aria-label="Pricing Notes"', '<p class="fine">Membership and single product prices are monthly and for one user. ' + D + ' PAY plans can be paid weekly, monthly or yearly. ' + D + ' takes no fee from your payments. Paid checkout is In Development, so nobody is charged yet. ' + D + " AI Systems is not VAT registered, so no VAT is added.</p>") +
  "  </main>";

const DESC = "Pricing for DALI PAY from £4.99 a week with no DALI fee on payments, and the DALI membership for PAY, Book, Invoice, Connect and Intel.";
for (const rel of ["pricing/index.html", "scripts/live-pages/pricing/index.html"]) {
  const f = join(root, rel);
  let t = readFileSync(f, "utf8");
  t = t.replace(/<main id="main">[\s\S]*<\/main>/, () => main);
  t = t.replace(/content="Pricing for (DALI BOOK and DALI PAY business invoicing:|the DALI membership, DALI Pay|DALI PAY from)[^"]*"/g, 'content="' + DESC + '"');
  if (!t.includes("dali-pricing.css")) t = t.replace('<link rel="stylesheet" href="/assets/dali-mark.css">', '<link rel="stylesheet" href="/assets/dali-mark.css">\n<link rel="stylesheet" href="/assets/dali-pricing.css">');
  if (!t.includes("dali-pricing-fx.js")) t = t.replace('<script src="/assets/dali-shine.js" defer></script>', '<script src="/assets/dali-shine.js" defer></script>\n<script src="/assets/dali-pricing-fx.js" defer></script>');
  writeFileSync(f, t);
}
console.log("Pricing page rendered from assets/dali-pricing.json");
