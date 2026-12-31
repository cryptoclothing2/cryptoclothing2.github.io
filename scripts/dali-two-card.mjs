import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data/generations.json"), "utf8"));
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const START = '<span class="dg-two-card-start" hidden></span>';
const END = '<span class="dg-two-card-end" hidden></span>';
const CSS_HREF = "/assets/dali-generations.css?v=5";

function two() {
  const g = data.generations.find((item) => item.id === "two");
  if (!g || !g.card) throw new Error("DALI Two card data missing");
  return g;
}

export function renderDaliTwoCard({ reveal = false } = {}) {
  const g = two();
  const c = g.card;
  const points = c.points.map((p) => "<li>" + esc(p) + "</li>").join("");
  return [
    '<article class="dg-card dg-two-card' + (reveal ? " dg-reveal" : "") + '" aria-labelledby="dg-two-h">',
    '<span class="dg-card-glow" aria-hidden="true"></span><span class="dg-card-sheen" aria-hidden="true"></span>',
    '<div class="dg-card-top"><span class="dg-gen">' + esc(c.eyebrow) + '</span><span class="ne-status ne-status-dev">' + esc(g.statusLabel) + "</span></div>",
    '<div class="dg-emblem" aria-hidden="true"><span class="dg-emblem-ring"></span><img src="/assets/dali-symbol.svg?v=2026-12-06" width="50" height="33" alt="" loading="lazy" decoding="async"></div>',
    '<h3 class="dg-name" id="dg-two-h"><span class="dali-mark">DALI</span> <span class="dg-word">Two</span></h3>',
    '<p class="dg-role">' + esc(c.role) + "</p>",
    '<p class="dg-sum">' + esc(c.summary) + "</p>",
    '<ul class="dg-points" aria-label="DALI Two highlights">' + points + "</ul>",
    '<div class="dg-actions"><span class="dali-launch-pill" data-launch-label="two"><span class="dali-launch-pill-text">' + esc(g.launchLabel || "") + '</span></span><a class="dg-link" href="' + esc(g.page) + '">About <span class="dali-mark">DALI</span> Two</a></div>',
    "</article>"
  ].join("");
}

function marked(card) {
  return START + card + END;
}

function placeLegacy(html, rel) {
  const card = renderDaliTwoCard({ reveal: false });
  let out = html;
  if (rel.endsWith("products/index.html") && out.includes("road-two") && !out.includes("dg-two-card-start")) {
    out = out.replace(/<li class="eco-next-card road-ai road-two">[\s\S]*?<\/li>/, '<li class="eco-next-card road-ai road-two dg-two-slot dg-step-two">' + marked(card) + "</li>");
  }
  if (rel.endsWith("company/index.html") && !out.includes("dg-two-card-start")) {
    out = out.replace(/<li><span><span class="dali-mark">DALI<\/span> Two, six AI engines[\s\S]*?<\/li>/, '<li class="dg-two-slot dg-step-two">' + marked(card) + "</li>");
  }
  if (rel.endsWith("products/dali-one/index.html") && !out.includes("dg-two-card-start")) {
    out = out.replace(/<a class="ne-other" href="\/products\/dali-two\/">[\s\S]*?<\/a>/, '<div class="dg-two-slot dg-step-two">' + marked(card) + "</div>");
  }
  if ((rel === "index.html" || rel.endsWith("home-generations.html") || rel.endsWith("live-pages/index.html")) && !out.includes("dg-two-card-start")) {
    const home = renderDaliTwoCard({ reveal: true });
    out = out.replace(/<article class="dg-card dg-reveal" aria-labelledby="dg-two-h">[\s\S]*?<\/article>/, marked(home));
  }
  return out;
}

export function applyDaliTwoCards(html, rel = "") {
  let out = placeLegacy(html, rel);
  const reveal = rel === "index.html" || rel.endsWith("fragments/home-generations.html") || rel.endsWith("live-pages/index.html");
  if (out.includes("dg-two-card-start")) {
    out = out.replace(/<span class="dg-two-card-start" hidden><\/span>[\s\S]*?<span class="dg-two-card-end" hidden><\/span>/g, marked(renderDaliTwoCard({ reveal })));
  }
  if (out.includes("dg-two-card") && !out.includes("dali-generations.css")) {
    out = out.replace("</head>", '<link rel="stylesheet" href="' + CSS_HREF + '">\n</head>');
  }
  if (out.includes("dali-generations.css")) {
    out = out.replace(/\/assets\/dali-generations\.css\?v=[^"]+/g, CSS_HREF);
  }
  return out;
}

export function writeDaliTwoCardFragment() {
  writeFileSync(join(root, "scripts/fragments/dali-two-card.html"), renderDaliTwoCard({ reveal: false }) + "\n");
}
