
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data/generations.json"), "utf8"));
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function launchPill(g) {
  if (!g.launchLabel) return "";
  return '<span class="dali-launch-pill" data-launch-label="' + esc(g.id) + '"><span class="dali-launch-pill-text">' + esc(g.launchLabel) + "</span></span>";
}

export function applyLaunchLabels(html) {
  return html.replace(/<span class="dali-launch-pill" data-launch-label="([^"]+)"><span class="dali-launch-pill-text">[^<]*<\/span><\/span>/g, (match, id) => {
    const g = data.generations.find((item) => item.id === id);
    return g && g.launchLabel ? launchPill(g) : match;
  });
}

// Replace legacy links into an unlaunched generation's app.
export function replaceLegacyLaunchLinks(html) {
  return html.replace(/<a\b[^>]*href="([^"]*\/\/two\.dali-ai\.co\.uk[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (match, href, inner) => {
    const g = data.generations.find((item) => item.id === "two");
    return g && g.launchLabel && !g.app ? launchPill(g) : match;
  });
}
