#!/usr/bin/env node
// Customer copy check for www.dali-ai.co.uk. Fails (exit 1) on:
// dashes used as punctuation, "coming soon", AI-sounding phrases, US spellings,
// unapproved regulatory or endorsement claims, and company status claims.
// Scans the visible text and key attributes of every .html page and every
// string in data/*.json. Run: node scripts/content-check.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set([".git", "node_modules", "fonts", "media", ".github", "scripts"]);

const RULES = [
  // Dashes
  { id: "em-dash", re: /\u2014|&mdash;|&#8212;|&#x2014;/i, msg: "Em dash. Use a full stop, comma or 'to'." },
  { id: "en-dash", re: /\u2013|&ndash;|&#8211;|&#x2013;/i, msg: "En dash. Use 'to' for ranges or rewrite the sentence." },
  { id: "other-dash", re: /[\u2012\u2015]/, msg: "Figure dash or horizontal bar." },
  { id: "double-hyphen", re: /(^|[^-!<>])--(?!>)([^-]|$)/, msg: "Double hyphen used as a dash." },
  { id: "spaced-hyphen", re: /\S\s-\s\S/, msg: "Spaced hyphen used as a dash." },
  // Banned wording
  { id: "coming-soon", re: /coming\s+soon/i, msg: "Say 'Early Access' or 'Available After Approval' instead." },
  // AI-sounding phrasing and jargon
  { id: "ai-phrase", re: new RegExp("\\b(" + [
    "seamless(ly)?", "leverag(e|es|ed|ing)", "unlock(s|ing)? (the|your)", "empower(s|ing)?", "cutting[- ]edge", "game[- ]chang(er|ing)",
    "revolutionis(e|es|ing)", "revolutioniz(e|es|ing)", "harness(es|ing)? the", "elevat(e|es|ing) your", "delv(e|es|ing)", "in today's",
    "next[- ]generation", "next[- ]gen", "state[- ]of[- ]the[- ]art", "supercharg(e|es|ed|ing)", "synerg(y|ies)", "world[- ]class", "unleash(es|ing)?",
    "effortless(ly)?", "transformative", "paradigm", "holistic", "tapestry", "best[- ]in[- ]class", "frictionless", "robust", "innovative",
    "a testament to", "look no further", "take (it|your business) to the next level", "dive in(to)?", "embark", "bustling", "realm", "furthermore",
    "moreover", "in conclusion", "ever[- ]evolving", "fast[- ]paced", "one[- ]stop[- ]shop", "end[- ]to[- ]end", "mission[- ]critical", "bank[- ]grade", "military[- ]grade"
  ].join("|") + ")\\b", "i"), msg: "AI-sounding or jargon phrase. Say it plainly." },
  // US spellings (British English site)
  { id: "us-spelling", re: new RegExp("\\b(" + [
    "color(s|ed|ful)?", "organiz(e|es|ed|ing|ation|ations)", "authoriz(e|es|ed|ing|ation)", "recogniz(e|es|ed|ing)", "optimiz(e|es|ed|ing|ation)",
    "personaliz(e|es|ed|ing)", "customiz(e|es|ed|ing)", "prioritiz(e|es|ed|ing)", "summariz(e|es|ed|ing)", "analyz(e|es|ed|ing)",
    "favorite(s)?", "behavior(s)?", "center(s|ed)?", "catalog(s)?", "cancel(ed|ing)", "license(s)? (to|for|terms|fee)", "enroll(s|ment)?",
    "fulfill(s|ment)?", "check[- ]?out page", "program(s)? (for|of)", "gray", "meter(s)?", "aluminum", "jewelry", "traveler(s)?", "modeling", "labeled"
  ].join("|") + ")\\b", "i"), msg: "US spelling. Use British English." },
  // Claims that need approval or evidence
  { id: "regulatory-claim", re: /\b(FCA[- ](authori[sz]ed|regulated|approved|registered)|(authori[sz]ed|regulated) by the (FCA|Financial Conduct Authority)|e-?money institution|PCI[- ]DSS (compliant|certified)|ISO ?27001|SOC ?2|GDPR[- ]certified)\b/i, msg: "Regulatory or certification claim." },
  { id: "endorsement-claim", re: /\b(endorsed by|official (WhatsApp|Meta|Apple|Google|Stripe|Microsoft) partner|in partnership with (WhatsApp|Meta|Apple|Google|Stripe|Microsoft)|approved by (WhatsApp|Meta|Apple|Google|Stripe|Microsoft)|backed by (WhatsApp|Meta|Apple|Google|Stripe|Microsoft))\b/i, msg: "Endorsement claim." },
  { id: "whatsapp-payments", re: /\bWhatsApp payments\b/i, msg: "Implies in-app WhatsApp payments. Say 'share payment links in WhatsApp chats'." },
  { id: "official-whatsapp", re: /\bofficial WhatsApp\b/i, msg: "Implies an official WhatsApp relationship." },
  { id: "whatsapp-partner", re: /\bWhatsApp partner\b/i, msg: "Implies a WhatsApp partnership." },
  { id: "send-money-whatsapp", re: /\bsend money on WhatsApp\b/i, msg: "Implies sending money through WhatsApp." },
  { id: "whatsapp-initiated", re: /\bWhatsApp-initiated\b/i, msg: "Implies a WhatsApp payment product." },
  { id: "retired-pricing", re: /£12\.99|£16\.99|£149\.99|£7\.99|£59\.99|£49\.99|£79\.99|£19\.99 a month|£179\.99|£359\.99|£719\.99|\b7 day free trial\b|\bDALI (Professional|Premium|Signature)\b|\b5% of each deposit\b/, msg: "Retired price. DALI sells one package, the DALI Suite, with a 3 Day Free Trial: £5.99 a week, £13.99 a month or £99.99 a year. On their own: PAY, BOOK, INVOICE and INTEL £3.99 a week, £9.99 a month or £69.99 a year; SuperChat £1.99 a week." },
  { id: "store-claim", re: /\b(download (it )?on the App Store|available (now )?on the App Store|get it on Google Play|available (now )?on Google Play|now on the App Store|now on Google Play)\b/i, msg: "App Store or Google Play availability claim." },
  { id: "company-claim", re: /\b(Ltd|Limited|company (number|no\.?)|registered in England)\b/, msg: "Company status claim. The Ltd is not incorporated yet; add to ALLOW only once it is." }
];

// Exact phrases allowed even though a rule matches (keep this list short and reviewed).
const ALLOW = [
  // Owner supplied sharing description (branding directive, 6 Dec 2026). Exact text only.
  "Discover the next generation of payments. DALI PAY is building a future where cryptocurrency, traditional money and everyday messaging platforms connect seamlessly. Crypto payments are not available yet. Experience our free interactive demo and be part of our journey.",
  // Owner supplied homepage supporting headline (web3 directive, 5 Dec 2026).
  "Intelligent software. Blockchain assisted payments. Seamless digital experiences.",
  "WhatsApp is a trademark of WhatsApp LLC. DALI is not affiliated with or endorsed by WhatsApp or Meta.",
  // DALI Super AI launch pricing and market comparison (approved prices, 20 Dec 2026): these clash with the retired membership prices above.
  "Typical single-AI daily plan elsewhere: from £18.99/mo (£65+/mo for three separate plans) vs £12.99/mo with DALI Super AI",
  "£12.99/mo",
  // DALI One Core launch pricing (owner decision, 31 Dec 2026): £7.99/mo launch price, normal £12.99/mo shown crossed out.
  "£7.99/mo",
  "£12.99/mo",
  "normal price of £12.99 a month",
  "£12.99 a month from 1 April 2027",
  "£179.99",
  // DALI Lite and Core launch pricing (owner decision, 1 Jan 2027): Lite normal £7.99 and Core normal £19.99.
  "£7.99",
  "£7.99 a month from 1 April 2027",
  "normal price of £7.99 a month",
  "£19.99 a month from 1 April 2027",
  "normal price of £19.99 a month",
];

// DALI AI Systems Ltd is incorporated (owner confirmed 10 Dec 2026), so the company name
// "DALI AI Systems Ltd" is allowed. Any other Ltd or Limited claim is still flagged.
const withoutCompanyName = (t) => t.replace(/(?:DALI )?AI Systems Ltd\b/g, "DALI AI Systems");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(name)) walk(p, out); }
    else if (/\.html$/.test(name) || (/\.json$/.test(name) && relative(root, dir) === "data")) out.push(p);
  }
  return out;
}

function htmlText(src) {
  const attrs = [];
  src.replace(/\s(?:alt|title|aria-label|placeholder|content|data-label)="([^"]*)"/gi, (_, v) => { attrs.push(v); return ""; });
  const ld = [];
  src.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (_, v) => { ld.push(...jsonStrings(JSON.parse(v))); return ""; });
  const body = src
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, "\n");
  return [...body.split("\n"), ...attrs, ...ld].map((s) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim()).filter(Boolean);
}

function jsonStrings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => jsonStrings(x, out));
  else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => { if (!k.startsWith("@")) jsonStrings(x, out); });
  return out;
}

const files = walk(root);
let problems = 0;
let lines = 0;
for (const f of files) {
  const src = readFileSync(f, "utf8");
  // Raw source check for dash characters and entities anywhere in customer files.
  const texts = f.endsWith(".json") ? jsonStrings(JSON.parse(src)).filter((s) => !/^(https?:|mailto:|\/)/.test(s)) : htmlText(src);
  lines += texts.length;
  for (const t of texts) {
    for (const r of RULES) {
      const m = (r.id === "company-claim" ? withoutCompanyName(t) : t).match(r.re);
      if (m && !ALLOW.some((a) => t.includes(a))) {
        problems++;
        console.error(`${relative(root, f)}: [${r.id}] ${r.msg}\n    "${t.length > 140 ? t.slice(0, 140) + "..." : t}"  (matched "${m[0]}")`);
      }
    }
  }
  for (const r of RULES.slice(0, 3)) {
    if (r.re.test(src) && !texts.some((t) => r.re.test(t))) {
      problems++;
      console.error(`${relative(root, f)}: [${r.id}] found in markup outside visible text.`);
    }
  }
}
if (problems) {
  console.error(`\nContent check failed: ${problems} problem(s) in ${files.length} files.`);
  process.exit(1);
}
console.log(`Content check passed: ${files.length} files, ${lines} text segments, ${RULES.length} rules.`);
