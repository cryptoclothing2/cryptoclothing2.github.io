// One place for the DALI Membership price, savings and allowances on www. Reads assets/dali-pricing.json. Savings are worked out from whole pence.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const j = JSON.parse(readFileSync(join(root, "assets/dali-pricing.json"), "utf8"));
export const TRIAL = j.trialDays + " Day Free Trial";
export const INTERVALS = ["week", "month", "year"];
export const WORDS = { week: { name: "Weekly", per: "a week" }, month: { name: "Monthly", per: "a month" }, year: { name: "Yearly", per: "a year" } };
export const pounds = (pence) => "£" + (pence / 100).toFixed(2);
export const pct = (saved, base) => Math.round((saved / base) * 100);

// Savings of the yearly price against 52 weekly or 12 monthly payments, in whole pence.
export function saveOf(pence) {
  const w52 = pence.week * 52, m12 = pence.month * 12;
  return {
    yearPerMonth: Math.round(pence.year / 12),
    vsWeeks: { base: w52, saved: w52 - pence.year, percent: pct(w52 - pence.year, w52) },
    vsMonths: { base: m12, saved: m12 - pence.year, percent: pct(m12 - pence.year, m12) },
  };
}
export const suitePence = j.suitePence;
export const suiteSave = saveOf(j.suitePence);
export const savingsNote = (pence) => { const s = saveOf(pence); return "Save " + s.vsMonths.percent + "% with yearly against 12 monthly payments, and " + s.vsWeeks.percent + "% against 52 weeks. Yearly works out at " + pounds(s.yearPerMonth) + " a month."; };
export const suiteNote = savingsNote(j.suitePence);
export const HEADLINE = TRIAL + ", then " + pounds(j.suitePence.week) + " a week";

// Price per day in pence, rounded to the nearest penny (mirrors perDayPence in the PAY dali-plans.ts).
export const perDayPence = (pence, i) => (i === "week" ? Math.round(pence / 7) : i === "month" ? Math.round((pence * 12) / 365) : Math.round(pence / 365));
export const perDayLabel = (pence, i) => "Just " + perDayPence(pence, i) + "p a day";

// Newcomer offer (owner, 15 Dec 2026): each product's own weekly price, their total, and the Membership weekly price against it. Whole pence throughout.
export const standalone = j.products.map((p) => ({ key: p.key, name: p.name, week: p.standalonePence, day: perDayPence(p.standalonePence, "week") }));
export const standaloneTotal = standalone.reduce((a, x) => a + x.week, 0);
export const offer = {
  total: standaloneTotal,
  totalDay: perDayPence(standaloneTotal, "week"),
  memberDay: perDayPence(j.suitePence.week, "week"),
  saveWeek: standaloneTotal - j.suitePence.week,
  savePercent: Math.floor(((standaloneTotal - j.suitePence.week) / standaloneTotal) * 100), // rounded down, so no claim overstates
};

// Plan savings against buying the five products separately (owner, 15 Dec 2026, t381u). The separate price for a period is the weekly total
// for a year (total x 52), spread over that period and rounded down to the penny; the percentage off is rounded down too, so no claim overstates.
export const separateFor = { week: standaloneTotal, month: Math.floor((standaloneTotal * 52) / 12), year: standaloneTotal * 52 };
export const planDeal = Object.fromEntries(["week", "month", "year"].map((i) => {
  const sep = separateFor[i], save = sep - j.suitePence[i];
  return [i, { separate: sep, save, percent: Math.floor((save / sep) * 100) }];
}));
