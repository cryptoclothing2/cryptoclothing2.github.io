#!/usr/bin/env node
// Applies the DALI Core launch and weekly prices from data/core-launch-pricing.json
// to the Core cards on /pricing/ and its scripts/live-pages copy.
// Run after changing the end date or a price: node scripts/core-launch-pricing.mjs
// Check only: node scripts/core-launch-pricing.mjs --check
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(root, "data/core-launch-pricing.json"), "utf8"));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function endLabel(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error("launchEndDate must be YYYY-MM-DD");
  return Number(m[3]) + " " + MONTHS[Number(m[2]) - 1] + " " + m[1];
}
const gbp = (n) => "£" + n.toFixed(2);
const pence = (p) => (p >= 100 ? "£" + (p / 100).toFixed(2) : p + "p");
const monthlyDay = (price) => Math.round((price * 12 * 100) / 365);
const weeklyDay = (price) => Math.round((price * 100) / 7);
function yearlyGbp(savedPence) {
  const poundsValue = savedPence / 100;
  return Number.isInteger(poundsValue) ? "£" + poundsValue : gbp(poundsValue);
}
const pct = (ref, launch) => Math.round(((ref - launch) / ref) * 100);

export function offerHtml(which) {
  const c = cfg[which];
  const end = endLabel(cfg.launchEndDate);
  const lockEnd = endLabel(cfg.priceLockEndDate);
  const ref = gbp(c.referencePriceGbp);
  const one = which === "daliOne";
  const future = endLabel(new Date(Date.parse(cfg.launchEndDate + "T00:00:00Z") + 86400000).toISOString().slice(0, 10));
  const monthlyBtn = one
    ? `<a class="d1p-choose dcl-choose dcl-recommended" href="https://one.dali-ai.co.uk/checkout?plan=core" target="_blank" rel="noopener noreferrer"><span>Choose Dali Core</span><span class="dali-cta-arrow" aria-hidden="true">→</span></a>`
    : `<a class="d2p-learn dcl-choose dali-cta-closed" href="/products/dali-two/"><span>Choose Dali Core</span><span class="dali-cta-arrow" aria-hidden="true">→</span><span class="dali-cta-status">In Development, not open yet</span></a>`;
  const weeklyBtn = one
    ? `<a class="d1p-choose dcl-choose dali-cta-closed" href="https://one.dali-ai.co.uk/#pricing" target="_blank" rel="noopener noreferrer"><span>Choose Weekly Core</span><span class="dali-cta-arrow" aria-hidden="true">→</span><span class="dali-cta-status">Not open yet</span></a>`
    : `<a class="d2p-learn dcl-choose dali-cta-closed" href="/products/dali-two/"><span>Choose Weekly Core</span><span class="dali-cta-arrow" aria-hidden="true">→</span><span class="dali-cta-status">In Development, not open yet</span></a>`;
  return `<!-- core-launch:${which}:start -->
              <div class="dcl-offer" data-launch-end="${cfg.launchEndDate}" data-lock-end="${cfg.priceLockEndDate}">
              <p class="dali-launch-flash">Launch offer</p>
              <div class="dali-savings"><span class="dali-save-badge">Save ${pct(c.referencePriceGbp, c.launchPriceGbp)}%</span><span class="dali-save-amount">You save ${gbp((Math.round(c.referencePriceGbp * 100) - Math.round(c.launchPriceGbp * 100)) / 100)} a month</span><span class="dali-save-year">${yearlyGbp((Math.round(c.referencePriceGbp * 100) - Math.round(c.launchPriceGbp * 100)) * 12)} a year</span></div>
              <p class="d1p-was"><s class="dali-was"><span class="dcl-sr">Normal price </span>${which === "daliOne" ? ref + "/mo" : ref}</s></p>
              <p class="dcl-future-price">${ref} a month from ${future}</p>
              <p class="d1p-price">${which === "daliOne" ? `<span class="d1-price dali-launch-price">${gbp(c.launchPriceGbp)}/mo</span>` : `<span class="d1-price dali-launch-price">${gbp(c.launchPriceGbp)}</span> <span class="d1-period">a month</span>`}</p>
              <p class="dcl-until">Launch price until ${end}</p>
              <p class="d12-day"><span class="dali-day-badge">Just ${pence(monthlyDay(c.launchPriceGbp))} a day</span></p>
              <p class="d1p-trial">3 day free trial for eligible new accounts</p>
              <p class="d1-credits dali-credit-panel"><strong>22,500 DALI Credits</strong> a month</p>
              <p class="dcl-rough dali-credit-panel">Roughly 2,000 typical chat messages or about 100 images a month.</p>
              ${monthlyBtn}
              <p class="dcl-keep">Subscribe on or before ${end} and your launch price is locked for ${cfg.priceLockMonths} months, until ${lockEnd}, as long as you stay subscribed without a break. If you cancel and join again, the normal price applies. We will give you ${cfg.priceLockNoticeDays} days' notice before your price moves to the normal price. From 1 April 2027, new monthly subscriptions pay the normal price of ${ref} a month.</p>
              ${one ? "" : `<p class="dcl-dev"><span class="dali-mark">DALI</span> Two is in development. These prices are shown for information, and the buttons open the <span class="dali-mark">DALI</span> Two page. Nothing can be bought yet.</p>`}
              </div>
              <!-- core-launch:${which}:end -->
`;
}


function savePence(ref, price) {
  return Math.round(ref * 100) - Math.round(price * 100);
}
function discountText(plan) {
  return pct(plan.referencePriceGbp, plan.priceGbp) + "% " + plan.discountName;
}
function replaceBetween(html, start, end, inner) {
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  if (a < 0 || b < 0) return html;
  return html.slice(0, a + start.length) + inner + html.slice(b);
}

function applyProductPage(html) {
  const c = cfg.daliOne;
  const ref = gbp(c.referencePriceGbp);
  const launch = gbp(c.launchPriceGbp);
  const future = endLabel(new Date(Date.parse(cfg.launchEndDate + "T00:00:00Z") + 86400000).toISOString().slice(0, 10));
  const saved = savePence(c.referencePriceGbp, c.launchPriceGbp);
  const block = [
    "",
    '                <p class="dsa-plan-name">Dali Core</p>',
    '                <p class="dali-launch-flash">Launch offer</p>',
    '                <div class="dali-savings"><span class="dali-save-badge">Save ' + pct(c.referencePriceGbp, c.launchPriceGbp) + '%</span><span class="dali-save-amount">You save ' + gbp(saved / 100) + ' a month</span><span class="dali-save-year">' + yearlyGbp(saved * 12) + ' a year</span></div>',
    '                <p class="dsa-plan-price"><s>' + ref + '/mo</s> <strong>' + launch + '/mo</strong></p>',
    '                <p class="dsa-plan-future">' + ref + ' a month from ' + future + '</p>',
    '                <p class="dsa-plan-discount">' + pct(c.referencePriceGbp, c.launchPriceGbp) + '% off launch price</p>',
    ""
  ].join("\n");
  const start = "<!-- core-launch:product-one:start -->";
  const end = "<!-- core-launch:product-one:end -->";
  if (html.includes(start)) return replaceBetween(html, start, end, block);
  const name = '<p class="dsa-plan-name">Dali Core</p>';
  const i = html.indexOf(name);
  if (i < 0) throw new Error("DALI One product Core plan not found");
  const j = html.indexOf('<p class="dsa-plan-credits">', i);
  return html.slice(0, i) + start + block + "                " + end + "\n                " + html.slice(j);
}

function applyOtherPlans(html) {
  const plans = cfg.otherPlans;
  if (!plans) return html;
  for (const key of ["executive", "sovereign"]) {
    const p = plans[key];
    const label = discountText(p);
    const was = gbp(p.referencePriceGbp);
    const price = gbp(p.priceGbp);
    const re = new RegExp('<p class="d1p-was"><s>£[0-9.]+</s> <span class="d1p-discount">[0-9]+% ' + p.discountName + '</span></p>\\s*<p class="d1p-price"><span class="d1-price">£[0-9.]+</span>', "g");
    html = html.replace(re, '<p class="d1p-was"><s>' + was + '</s> <span class="d1p-discount">' + label + '</span></p>\n              <p class="d1p-price"><span class="d1-price">' + price + '</span>');
    const re2 = new RegExp('<p class="dsa-plan-price"><s>£[0-9.]+</s> <strong>£[0-9.]+/mo</strong></p>\\s*<p class="dsa-plan-discount">[0-9]+% ' + p.discountName + '</p>', "g");
    html = html.replace(re2, '<p class="dsa-plan-price"><s>' + was + '</s> <strong>' + price + '/mo</strong></p>\n                <p class="dsa-plan-discount">' + label + '</p>');
  }
  return html;
}


function liteCard(which) {
  const one = which === "daliOne";
  const c = cfg[which].lite;
  const end = endLabel(cfg.launchEndDate);
  const lockEnd = endLabel(cfg.priceLockEndDate);
  const future = endLabel(new Date(Date.parse(cfg.launchEndDate + "T00:00:00Z") + 86400000).toISOString().slice(0, 10));
  const ref = gbp(c.referencePriceGbp);
  const saved = savePence(c.referencePriceGbp, c.launchPriceGbp);
  const credits = Number(c.credits).toLocaleString("en-GB");
  const btn = one
    ? `<a class="d1p-choose dcl-choose" href="https://one.dali-ai.co.uk/checkout?plan=lite" target="_blank" rel="noopener noreferrer"><span>Choose Dali Lite</span><span class="dali-cta-arrow" aria-hidden="true">→</span></a>`
    : `<a class="d2p-learn dcl-choose dali-cta-closed" href="/products/dali-two/"><span>Choose Dali Lite</span><span class="dali-cta-arrow" aria-hidden="true">→</span><span class="dali-cta-status">In Development, not open yet</span></a>`;
  const cls = one ? "d1p-card dali-fx-card d12-one d1p-lite" : "d2p-card dali-fx-card d12-two d2p-lite";
  const dev = one ? "" : `<span class="d2p-dev">In Development</span>`;
  const sys = one ? "DALI</span> One" : "DALI</span> Two";
  return `<!-- core-launch:${which}-lite:start -->
            <li class="${cls}">
              <div class="d1p-head"><span class="d12-sys"><img class="d1p-mark" src="/assets/dali-symbol.svg?v=2026-12-06" width="42" height="28" alt="" aria-hidden="true"><span class="d12-sys-name"><span class="dali-mark">${sys}</span></span></span>${dev}<span class="d1p-badge">Lite</span></div>
              <h3 class="d1-name"><span class="dali-mark">Dali</span> Lite</h3>
              <div class="dcl-offer" data-launch-end="${cfg.launchEndDate}" data-lock-end="${cfg.priceLockEndDate}">
              <p class="dali-launch-flash">Launch offer</p>
              <div class="dali-savings"><span class="dali-save-badge">Save ${pct(c.referencePriceGbp, c.launchPriceGbp)}%</span><span class="dali-save-amount">You save ${gbp(saved / 100)} a month</span><span class="dali-save-year">${yearlyGbp(saved * 12)} a year</span></div>
              <p class="d1p-was"><s class="dali-was"><span class="dcl-sr">Normal price </span>${ref}</s></p>
              <p class="dcl-future-price">${ref} a month from ${future}</p>
              <p class="d1p-price"><span class="d1-price dali-launch-price">${gbp(c.launchPriceGbp)}</span> <span class="d1-period">a month</span></p>
              <p class="dcl-until">Launch price until ${end}</p>
              <p class="d12-day"><span class="dali-day-badge">Just ${pence(monthlyDay(c.launchPriceGbp))} a day</span></p>
              <p class="d1p-trial">3 day free trial for eligible new accounts</p>
              <p class="d1-credits dali-credit-panel"><strong>${credits} DALI Credits</strong> a month</p>
              ${btn}
              <p class="dcl-keep">Subscribe on or before ${end} and your launch price is locked for ${cfg.priceLockMonths} months, until ${lockEnd}, as long as you stay subscribed without a break. If you cancel and join again, the normal price applies. We will give you ${cfg.priceLockNoticeDays} days' notice before your price moves to the normal price. From 1 April 2027, new monthly subscriptions pay the normal price of ${ref} a month.</p>
              </div>
            </li>
            <!-- core-launch:${which}-lite:end -->`;
}

function insertLite(html) {
  for (const which of ["daliOne", "daliTwo"]) {
    const start = `<!-- core-launch:${which}-lite:start -->`;
    const end = `<!-- core-launch:${which}-lite:end -->`;
    if (html.includes(start)) {
      const a = html.indexOf(start);
      const b = html.indexOf(end) + end.length;
      html = html.slice(0, a) + html.slice(b).replace(/^\s*/, "");
    }
  }
  const marker = '<li class="d1p-card dali-fx-card d12-one d1p-core">';
  const i = html.indexOf(marker);
  if (i < 0) throw new Error("Core card missing for Lite");
  return html.slice(0, i) + liteCard("daliOne") + "\n            " + liteCard("daliTwo") + "\n            " + html.slice(i);
}

function applyBillingNote(html) {
  if (cfg.weeklyEnabled) return html;
  return html.replace(
    "Paid plans are billed in GBP, monthly or weekly, not daily. The per-day figures divide 12 monthly payments by 365 days, or divide a weekly payment by 7, and round to the nearest penny.",
    "Paid plans are billed in GBP monthly. The per-day figures divide 12 monthly payments by 365 days and round to the nearest penny."
  );
}

function applyComparison(html) {
  const cmp = cfg.comparison;
  if (!cmp) return html;
  const block = `<!-- core-launch:comparison:start -->
          <div class="dcl-compare">
            <p class="dcl-compare-one"><span class="dali-mark">DALI</span> One: ${cmp.daliOne}</p>
            <p class="dcl-compare-two"><span class="dali-mark">DALI</span> Two: ${cmp.daliTwo}</p>
            <p class="dcl-compare-note">${cmp.footnote}</p>
          </div>
          <!-- core-launch:comparison:end -->`;
  const start = "<!-- core-launch:comparison:start -->";
  const end = "<!-- core-launch:comparison:end -->";
  if (html.includes(start)) {
    const a = html.indexOf(start);
    const b = html.indexOf(end) + end.length;
    return html.slice(0, a) + block + html.slice(b);
  }
  const anchor = '<div class="d12-heads">';
  const i = html.indexOf(anchor);
  if (i < 0) return html;
  return html.slice(0, i) + block + "\n          " + html.slice(i);
}

function applyProductLite(html) {
  const c = cfg.daliOne.lite;
  const ref = gbp(c.referencePriceGbp);
  const future = endLabel(new Date(Date.parse(cfg.launchEndDate + "T00:00:00Z") + 86400000).toISOString().slice(0, 10));
  const saved = savePence(c.referencePriceGbp, c.launchPriceGbp);
  const credits = Number(c.credits).toLocaleString("en-GB");
  const card = `<!-- core-launch:product-lite:start -->
              <li class="dsa-plan dsa-plan-lite">
                <span class="dsa-spec dsa-spec-border" aria-hidden="true"></span>
                <p class="dsa-plan-name">Dali Lite</p>
                <p class="dali-launch-flash">Launch offer</p>
                <div class="dali-savings"><span class="dali-save-badge">Save ${pct(c.referencePriceGbp, c.launchPriceGbp)}%</span><span class="dali-save-amount">You save ${gbp(saved / 100)} a month</span><span class="dali-save-year">${yearlyGbp(saved * 12)} a year</span></div>
                <p class="dsa-plan-price"><s>${ref}/mo</s> <strong>${gbp(c.launchPriceGbp)}/mo</strong></p>
                <p class="dsa-plan-future">${ref} a month from ${future}</p>
                <p class="dsa-plan-credits">${credits} <span class="dali-mark">DALI</span> Credits</p>
                <a class="dsa-plan-cta" href="https://one.dali-ai.co.uk/checkout?plan=lite" target="_blank" rel="noopener noreferrer"><span>Choose Dali Lite</span></a>
              </li>
              <!-- core-launch:product-lite:end -->`;
  const start = "<!-- core-launch:product-lite:start -->";
  const end = "<!-- core-launch:product-lite:end -->";
  if (html.includes(start)) {
    const a = html.indexOf(start);
    const b = html.indexOf(end) + end.length;
    html = html.slice(0, a) + card + html.slice(b);
  } else {
    const marker = '<li class="dsa-plan dsa-plan-featured">';
    const i = html.indexOf(marker);
    if (i < 0) throw new Error("Product Core plan not found");
    html = html.slice(0, i) + card + "\n              " + html.slice(i);
  }
  const cmp = cfg.comparison;
  const cstart = "<!-- core-launch:product-comparison:start -->";
  const cend = "<!-- core-launch:product-comparison:end -->";
  const cblock = `${cstart}\n        <p class="dcl-compare-one">${cmp.daliOne}</p>\n        <p class="dcl-compare-note">${cmp.footnote}</p>\n        ${cend}`;
  if (html.includes(cstart)) {
    const a = html.indexOf(cstart);
    const b = html.indexOf(cend) + cend.length;
    html = html.slice(0, a) + cblock + html.slice(b);
  } else {
    const h = 'id="ne-plans-h"';
    const i = html.indexOf(h);
    const close = html.indexOf("</h2>", i) + 5;
    html = html.slice(0, close) + "\n        " + cblock + html.slice(close);
  }
  return html;
}

const FILES = ["pricing/index.html", "scripts/live-pages/pricing/index.html", "products/dali-one/index.html"];
const check = process.argv.includes("--check");
let stale = 0;
for (const rel of FILES) {
  const path = join(root, rel);
  let html = readFileSync(path, "utf8");
  const before = html;
  if (rel === "products/dali-one/index.html") {
    html = applyOtherPlans(applyProductLite(applyProductPage(html)));
    if (html !== before) {
      stale++;
      if (!check) writeFileSync(path, html);
    }
    continue;
  }
  html = applyBillingNote(applyComparison(insertLite(applyOtherPlans(html))));
  for (const [which, cls] of [["daliOne", "d1p-card d12-one d1p-core"], ["daliTwo", "d2p-card d12-two d2p-core"]]) {
    const startMark = `<!-- core-launch:${which}:start -->`;
    const endMark = `<!-- core-launch:${which}:end -->`;
    if (html.includes(startMark)) {
      const a = html.indexOf(startMark);
      const b = html.indexOf(endMark) + endMark.length + 1;
      html = html.slice(0, a) + offerHtml(which) + html.slice(b);
      continue;
    }
    const cardStart = html.indexOf(`<li class="${cls}">`);
    if (cardStart < 0) throw new Error("Core card not found: " + cls);
    const cardEnd = html.indexOf("\n            </li>", cardStart);
    const card = html.slice(cardStart, cardEnd);
    const wasAt = card.indexOf('<p class="d1p-was">');
    const a = wasAt >= 0 ? wasAt : card.indexOf('<p class="d1p-price">');
    const listStart = card.indexOf('<ul class="d1p-list">');
    const listEnd = card.indexOf("</ul>", listStart) + 5;
    const head = card.slice(0, a);
    const features = card.slice(listStart, listEnd);
    html = html.slice(0, cardStart) + head + offerHtml(which) + "              " + features + "\n            </li>" + html.slice(cardEnd + "\n            </li>".length);
  }
  if (html !== before) {
    stale++;
    if (!check) writeFileSync(path, html);
  }
}
if (check && stale) {
  console.error("Core launch pricing is out of date. Run node scripts/core-launch-pricing.mjs");
  process.exit(1);
}
console.log(check ? "Core launch pricing check passed." : "Core launch pricing applied to " + stale + " file(s).");
