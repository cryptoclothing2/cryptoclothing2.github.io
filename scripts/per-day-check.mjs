// Checks the DALI Membership price per day, the yearly savings and the allowances shown on www (owner decision, 15 Dec 2026).
import { perDayPence, perDayLabel, j, saveOf, pounds, INTERVALS } from "./pricing-lib.mjs";
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { console.error(what + " failed: " + JSON.stringify(a)); process.exit(1); } };
eq(j.suitePence, { week: 599, month: 1199, year: 9999 }, "Membership prices");
eq(j.trialDays, 3, "trial days");
eq(INTERVALS.map((i) => pounds(j.suitePence[i])), ["£5.99", "£11.99", "£99.99"], "Membership price labels");
eq(INTERVALS.map((i) => perDayPence(j.suitePence[i], i)), [86, 39, 27], "Membership per day");
eq(INTERVALS.map((i) => perDayLabel(j.suitePence[i], i)), ["Just 86p a day", "Just 39p a day", "Just 27p a day"], "Membership per day labels");
const s = saveOf(j.suitePence);
eq([s.vsMonths.percent, s.vsWeeks.percent, s.yearPerMonth], [31, 68, 833], "yearly saving against monthly, against weekly, and per month");
eq(j.products.map((p) => p.key), ["pay", "book", "invoice", "intel", "connect"], "included products");
for (const p of j.products) if (p.allowances.length < 3) { console.error("Allowances missing for " + p.key); process.exit(1); }
eq(j.products.find((p) => p.key === "book").allowances.slice(0, 2), ["60 Business Bookings A Month", "25 Personal Bookings A Month"], "DALI BOOK allowances");
eq(j.products.find((p) => p.key === "intel").allowances.slice(0, 3), ["5 Competitor Pages Tracked", "Pages Checked Once A Day", "10 AI Reports A Month"], "DALI INTEL allowances");
console.log("Per day check passed: Membership 86p, 39p, 27p a day; yearly saves 31% against monthly and 68% against weekly; allowances present for all 5 products.");
