import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const js = read("albie-2/albie-widget.js");
const css = read("albie-2/albie-widget.css");

function scope(attrs, hostname = "localhost") {
  const start = js.indexOf("  var script = document.currentScript;");
  const end = js.indexOf("  function detectSite()");
  assert(start >= 0 && end > start);
  const detectEnd = js.indexOf("\n  }", end);
  assert(detectEnd > end);
  const apply = js.match(/if \(chalkBoard\) root\.setAttribute\([^;]+;/)[0];
  const result = {};
  const script = attrs === null ? null : { getAttribute: (k) => attrs[k] ?? null };
  vm.runInNewContext(
    js.slice(start, detectEnd + 4) + "\n" + apply,
    {
      document: { currentScript: script },
      location: { hostname },
      root: { setAttribute: (k, v) => { result[k] = v; } },
      search: () => {},
    }
  );
  return result;
}

test("only an explicit chalk attribute enables the dark chalkboard", () => {
  assert.deepEqual(scope({ "data-albie-board": "chalk" }), { "data-albie-board": "chalk" });
  assert.deepEqual(scope(null), {});
  assert.deepEqual(scope({ "data-albie-site": "one" }), {});
  assert.deepEqual(scope({ "data-albie-site": "website" }, "www.dali-ai.co.uk"), {});
  assert.deepEqual(scope({ "data-albie-board": "other" }), {});
  assert.deepEqual(scope({ "data-albie-theme": "storm" }, "two.dali-ai.co.uk"), {});
  assert.deepEqual(scope({ "data-albie-theme": "storm", "data-albie-board": "chalk" }), {});
});

test("all website widget tags opt in and use the same cache version", () => {
  let count = 0;
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!/\.(html|mjs)$/.test(entry.name)) continue;
      const text = fs.readFileSync(full, "utf8");
      for (const [tag] of text.matchAll(/<(?:script|link)\b[^>]*albie-widget\.(?:js|css)[^>]*>/g)) {
        count++;
        assert.match(tag, /data-albie-board="chalk"/, full);
        if (tag.startsWith("<script")) assert.match(tag, /data-albie-games="on"/, full);
        assert.match(tag, /albie-widget\.(?:js|css)\?v=18"/, full);
      }
    }
  }
  walk(root);
  assert.equal(count, 106);
});

test("chalkboard styles are scoped, static for reduced motion, and use a local SVG", () => {
  const marker = "/* Main website only:";
  const added = css.slice(css.indexOf(marker));
  assert(css.includes(marker));
  const clean = added.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector] of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const part of selector.split(",")) {
      const s = part.trim();
      if (s === "from" || s === "to") continue;
      assert(s.startsWith('#albie2-root[data-albie-board="chalk"]:not([data-albie-theme="storm"])'), s);
    }
  }
  assert.match(added, /@media\(prefers-reduced-motion:reduce\)[\s\S]*animation:none;transform:none/);
  const svg = read("albie-2/albie-site-chalkboard.svg");
  assert(added.includes('url("albie-site-chalkboard.svg?v=13")'));
  assert(svg.includes("#F3EFE3"));
  assert(!/<(?:script|foreignObject|image|animate)\b/.test(svg));
  assert(!/(?:href|src)=/.test(svg));
  const paths = (s) => [...s.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]).sort();
  const erasures = new Set(["M-30 310 Q140 270 310 345", "M100 555 Q245 510 450 545", "M-20 740 Q120 690 250 710"]);
  const actual = paths(svg).filter((d) => !erasures.has(d));
  assert.ok(JSON.stringify(actual) === JSON.stringify(paths(read("albie-2/albie-lightboard.svg"))), "Science artwork must match the light board");
});

test("opening, skipping and closing timers remain intact", () => {
  assert(js.includes("var INTRO_MS = 4700;"));
  assert(js.includes("var CLOSE_MS = 480;"));
  assert(js.includes("var BACKDROP_FADE_MS = 700;"));
  assert(js.includes('var skipBtn = el("button", "albie2-skip", "Skip Animation");'));
  assert(js.includes('closeIntroBtn.setAttribute("aria-label", "Close Albie");'));
});

test("light board reuses the website chalkboard layout in soft indigo pencil", () => {
  const site = read("albie-2/albie-site-chalkboard.svg");
  const light = read("albie-2/albie-lightboard.svg");
  const transforms = (svg) => [...svg.matchAll(/\btransform="([^"]+)"/g)].map((m) => m[1]);
  const paths = (svg) => [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]);
  const artStart = site.indexOf('<g fill="none" filter="url(#site-chalk)"');
  const art = site.slice(artStart);
  assert.deepEqual(transforms(light), transforms(art));
  const erasures = new Set(["M-30 310 Q140 270 310 345", "M100 555 Q245 510 450 545", "M-20 740 Q120 690 250 710"]);
  assert.deepEqual(paths(light), paths(art).filter((d) => !erasures.has(d)));
  assert(light.includes("#4A3F8F"));
  assert(!light.includes("#F3EFE3"));
  assert(light.includes('filter="url(#grain)" opacity="0.55"'));
  assert(light.includes('id="pencil"'));
  assert(!light.includes("site-slate"));
  const css = read("albie-2/albie-widget.css");
  assert(css.includes('url("albie-lightboard.svg")'));
  assert(css.includes("#FBF6EC"));
});
