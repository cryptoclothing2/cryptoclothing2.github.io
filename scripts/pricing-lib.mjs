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
