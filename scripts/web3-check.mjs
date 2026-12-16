#!/usr/bin/env node
// Extra checks for the built pages (added with the Web3 redesign, Dec 2026).
// Fails (exit 1) on:
//  1. Banned customer words: real-time, compliant, compliance, live, every,
//     automatic(ally), scheduled, coming soon, plus overclaiming security words.
//  2. Em dashes, en dashes and double hyphens anywhere in visible text.
//  3. Cliche phrases listed in the brand brief.
//  4. Third party logo files or promotional crypto wording.
//  5. Broken internal links: every href="/..." must resolve to a file in the
//     repo, and every #fragment must exist as an id on the target page.
// Run: node scripts/web3-check.mjs
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set([".git", "node_modules", "fonts", "media", ".github", "scripts"]);
const walk = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (!SKIP.has(n)) walk(p, out); } else if (n.endsWith(".html")) out.push(p); } return out; };

const RULES = [
  { id: "banned-word", re: /\b(real[- ]?time|compliant|compliance|live|every|everything|everyone|automatic|automatically|scheduled)\b/i },
  { id: "coming-soon", re: /coming\s+soon/i },
  { id: "security-overclaim", re: /\b(unhackable|impenetrable|bulletproof|100% secure|fully secure|fraud[- ]proof)\b/i },
  { id: "dash", re: /\u2014|\u2013|&mdash;|&ndash;|(^|[^-!<>])--(?!>)([^-]|$)/ },
  { id: "cliche", re: /revolutionising the digital landscape|unlocking limitless potential|cutting edge solutions|empowering the future|embark on a journey/i },
  { id: "crypto-promo", re: /\b(buy (sol|solana|bitcoin|btc|eth|ethereum|crypto)|invest in|returns?\b on|guaranteed return|price prediction|to the moon|trade crypto|exchange rate for)\b/i }
];

// Owner-approved uses of "Live": the Live status tags on DALI INVOICE and DALI ID
// (shown as a standalone "Live" label), the sentence on the DALI INVOICE page, and the
// ecosystem sentence that lists the status labels. LiveTrack is a product name and is
// not matched by the word rule.
const ALLOW_LIVE_TEXT = [
  "INVOICE is live.",
  "from Available Now and Live to Ready For Partner Launch"
];
function allowed(id, t) {
  if (id !== "banned-word" || !/\blive\b/i.test(t)) return false;
  if (t === "Live") return true;
  // Owner wording "LIVE NOW" for every product that is out (16 Dec 2026): allowed only as that exact badge text.
  if (t === "LIVE NOW") return true;
  // Owner wording "Live Now" for DALI Connect (13 Dec 2026): allowed only as that exact phrase.
  if (/\blive\b/i.test(t.replace(/\bLive Now\b/g, "")) === false && /\bLive Now\b/.test(t)) return true;
  return ALLOW_LIVE_TEXT.some((a) => t.includes(a));
}

function visible(src) {
  const attrs = [];
  src.replace(/\s(?:alt|title|aria-label|placeholder|content)="([^"]*)"/gi, (_, v) => { attrs.push(v); return ""; });
  const body = src.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, "\n");
  return [...body.split("\n"), ...attrs].map((s) => s.replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()).filter(Boolean);
}

const files = walk(root);
const ids = new Map(files.map((f) => [f, new Set([...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const legacy = (() => { try { return Object.keys(JSON.parse(readFileSync(join(root, "data/site.json"), "utf8")).legacyAnchors); } catch { return []; } })();
const resolve = (p) => {
  const clean = p.split("?")[0];
  const cands = clean.endsWith("/") ? [join(root, clean, "index.html")] : [join(root, clean), join(root, clean, "index.html")];
  return cands.find((c) => existsSync(c) && statSync(c).isFile());
};

let problems = 0, words = 0, links = 0;
const fail = (msg) => { problems++; console.error(msg); };
for (const f of files) {
  const rel = relative(root, f);
  const src = readFileSync(f, "utf8");
  for (const t of visible(src)) {
    words++;
    for (const r of RULES) { const m = t.match(r.re); if (m && !allowed(r.id, t)) fail(`${rel}: [${r.id}] "${t.slice(0, 120)}" (matched "${m[0]}")`); }
  }
  if (/(phantom|coinbase|usdc)[^"']*\.(svg|png|jpe?g|webp)/i.test(src)) fail(`${rel}: [third-party-logo] logo file reference found`);
  for (const m of src.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    links++;
    const [path, frag] = href.split("#");
    const target = path === "" ? f : resolve(path);
    if (!target) { fail(`${rel}: [broken-link] ${href}`); continue; }
    if (frag && target.endsWith(".html") && !ids.get(target)?.has(frag) && !(target === join(root, "index.html") && legacy.includes(frag))) fail(`${rel}: [broken-anchor] ${href}`);
  }
  for (const m of src.matchAll(/\s(?:src)="(\/[^"]+)"/g)) { links++; if (!resolve(m[1])) fail(`${rel}: [missing-asset] ${m[1]}`); }
  for (const m of src.matchAll(/<link [^>]*href="(\/[^"]+)"/g)) { if (!resolve(m[1])) fail(`${rel}: [missing-asset] ${m[1]}`); }
}
if (problems) { console.error(`\nWeb3 check failed: ${problems} problem(s) in ${files.length} pages.`); process.exit(1); }
console.log(`Web3 check passed: ${files.length} pages, ${words} text segments, ${links} internal links and assets, 0 problems.`);
