// Same games checks as the DALI One and DALI Two Vitest suite.

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm"); const assert = require("node:assert/strict"); const { describe, it } = require("node:test");

function expect(actual) {
  return {
    toBe(v) { assert.strictEqual(actual, v); },
    toEqual(v) { assert.deepStrictEqual(actual, v); },
    toHaveLength(v) { assert.strictEqual(actual.length, v); },
    toContain(v) { assert.ok(actual.includes(v), 'Expected to contain ' + v); },
    toMatch(v) { assert.match(actual, v); },
    toBeLessThan(v) { assert.ok(actual < v); },
    toBeGreaterThan(v) { assert.ok(actual > v); },
    toBeCloseTo(v, digits = 2) { assert.ok(Math.abs(actual - v) < Math.pow(10, -digits) / 2, actual + ' not close to ' + v); },
    not: {
      toMatch(v) { assert.doesNotMatch(actual, v); },
    },
  };
}

const js = fs.readFileSync(path.resolve(__dirname, "../albie-2/albie-widget.js"), "utf8");
const start = js.indexOf("// ALBIE_GAMES_LOGIC_START");
const end = js.indexOf("// ALBIE_GAMES_LOGIC_END");
const ctx = {};
vm.runInNewContext(
  js.slice(start, end) +
    "\nthis.api = { C: GAMES_C, massEnergy: gamesMassEnergy, gamma: gamesGamma, twinTrip: gamesTwinTrip, photoelectric: gamesPhotoelectric, shuffle: gamesShuffle, score: gamesScore, quiz: GAMES_QUIZ };",
  ctx
);
const api = ctx.api;

describe("Albie games logic", () => {
  it("uses the exact speed of light", () => {
    expect(api.C).toBe(299792458);
  });

  it("computes E=mc^2 for everyday objects", () => {
    const clip = api.massEnergy(1);
    expect(clip.joules).toBeCloseTo(8.987551787368176e13, -2);
    expect(clip.kwh).toBeCloseTo(8.987551787368176e13 / 3.6e6, 0);
    const raisin = api.massEnergy(0.5);
    expect(raisin.joules).toBeCloseTo(clip.joules / 2, -2);
    const apple = api.massEnergy(150);
    expect(apple.joules / clip.joules).toBeCloseTo(150, 6);
    expect(clip.phoneCharges).toBeCloseTo(clip.joules / 54000, 0);
    expect(clip.tntTonnes).toBeCloseTo(clip.joules / 4.184e9, 3);
    expect(api.massEnergy(-3).joules).toBe(0);
  });

  it("computes the Lorentz factor", () => {
    expect(api.gamma(0)).toBe(1);
    expect(api.gamma(0.6)).toBeCloseTo(1.25, 10);
    expect(api.gamma(0.8)).toBeCloseTo(1 / 0.6, 10);
    expect(api.gamma(0.99)).toBeCloseTo(7.088812, 5);
    expect(api.gamma(1)).toBeLessThan(100);
    expect(api.gamma(-1)).toBe(1);
  });

  it("works out how much less the travelling twin ages", () => {
    const r = api.twinTrip(0.8, 10);
    expect(r.travellerYears).toBeCloseTo(6, 10);
    expect(r.difference).toBeCloseTo(4, 10);
    const still = api.twinTrip(0, 10);
    expect(still.difference).toBeCloseTo(0, 10);
  });

  it("releases electrons only at or above the threshold frequency", () => {
    expect(api.photoelectric(2, 3, 3).emitted).toBe(false);
    expect(api.photoelectric(2, 3, 3).electrons).toBe(0);
    expect(api.photoelectric(3, 3, 1).emitted).toBe(true);
    expect(api.photoelectric(3, 3, 1).electrons).toBe(1);
    expect(api.photoelectric(5, 3, 3).electrons).toBe(3);
    expect(api.photoelectric(5, 3, 2).electrons).toBe(2);
  });

  it("scores the quiz and keeps eight sourced questions", () => {
    expect(api.quiz).toHaveLength(8);
    for (const q of api.quiz) {
      expect(q.options).toContain(q.answer);
      expect(q.options).toHaveLength(4);
      expect(q.url).toMatch(/^https:\/\//);
    }
    const right = api.quiz.map((q) => q.answer);
    expect(api.score(right, api.quiz)).toBe(8);
    const wrong = api.quiz.map(() => "nope");
    expect(api.score(wrong, api.quiz)).toBe(0);
    const mixed = right.slice();
    mixed[0] = "x";
    mixed[3] = "y";
    expect(api.score(mixed, api.quiz)).toBe(6);
  });

  it("shuffles without losing items", () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = api.shuffle(src, () => 0.42);
    expect(out.slice().sort((a, b) => a - b)).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("keeps the games opt-in and free of banned copy", () => {
    const ui = js.slice(js.indexOf("// ALBIE_GAMES_UI_START"), js.indexOf("// ALBIE_GAMES_UI_END"));
    expect(js).toContain('getAttribute("data-albie-games") === "on"');
    expect(ui).toContain("if (gamesOn) setupAlbieGames();");
    expect(ui + js.slice(start, end)).not.toMatch(/\u2014/);
    expect(ui).not.toMatch(/real-time|unlimited|coming soon|\bevery\b|I discovered|my theory/i);
    expect(ui).toContain("Play with Albie");
    expect(ui).toContain("What Einstein Showed");
  });
});

describe("Replay Intro plays the opening again", () => {
  it("replays the intro immediately and keeps clearing the saved skip", () => {
    const start = js.indexOf('replayBtn.addEventListener("click"');
    const handler = js.slice(start, start + 220);
    expect(handler).toContain("rememberIntroSkip(false);");
    expect(handler).toContain("replayIntroNow();");
    const fnStart = js.indexOf("function replayIntroNow(");
    expect(fnStart).toBeGreaterThan(-1);
    const fn = js.slice(fnStart, js.indexOf("replayBtn.addEventListener", fnStart));
    expect(fn).toContain('motion = "opening";');
    expect(fn).toContain('panel.classList.add("albie2-intro");');
    expect(fn).toContain("runIntro();");
    expect(fn).toContain("showIntroControls();");
    expect(fn).toContain("setTimeout(settleIntro");
  });

  it("keeps game content clear of the rounded bottom border", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../albie-2/albie-widget.css"), "utf8");
    expect(css).toContain(".albie2-panel.albie2-games-open .albie2-body");
    expect(css).toContain("padding-bottom:max(16px, env(safe-area-inset-bottom, 0px));");
    expect(css).toContain("scroll-padding-bottom:16px;");
  });
});
