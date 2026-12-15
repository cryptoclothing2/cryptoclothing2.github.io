// Checks the DALI Membership price per day, the yearly savings and the allowances shown on www (owner decision, 15 Dec 2026).
import { perDayPence, perDayLabel, j, saveOf, pounds, INTERVALS, offer, standalone, planDeal, separateFor } from "./pricing-lib.mjs";
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { console.error(what + " failed: " + JSON.stringify(a)); process.exit(1); } };
eq(j.suitePence, { week: 499, month: 1199, year: 9999 }, "Membership prices");
eq(j.trialDays, 3, "trial days");
eq(INTERVALS.map((i) => pounds(j.suitePence[i])), ["£4.99", "£11.99", "£99.99"], "Membership price labels");
eq(INTERVALS.map((i) => perDayPence(j.suitePence[i], i)), [71, 39, 27], "Membership per day");
eq(INTERVALS.map((i) => perDayLabel(j.suitePence[i], i)), ["Just 71p a day", "Just 39p a day", "Just 27p a day"], "Membership per day labels");
const s = saveOf(j.suitePence);
eq([s.vsMonths.percent, s.vsWeeks.percent, s.yearPerMonth], [31, 61, 833], "yearly saving against monthly, against weekly, and per month");
eq(j.products.map((p) => p.key), ["pay", "book", "invoice", "intel", "connect"], "included products");
for (const p of j.products) if (p.allowances.length < 3) { console.error("Allowances missing for " + p.key); process.exit(1); }
eq(j.products.find((p) => p.key === "book").allowances.slice(0, 2), ["60 Business Bookings A Month", "25 Personal Bookings A Month"], "DALI BOOK allowances");
eq(j.products.find((p) => p.key === "intel").allowances.slice(0, 3), ["5 Competitor Pages Tracked", "Pages Checked Once A Day", "10 AI Reports A Month"], "DALI INTEL allowances");
// Newcomer offer (owner, 15 Dec 2026): products on their own per week, the total, the Membership per day and the saving.
eq(standalone.map((x) => [x.key, pounds(x.week), x.day]), [["pay", "£3.99", 57], ["book", "£3.99", 57], ["invoice", "£3.99", 57], ["intel", "£3.99", 57], ["connect", "£2.99", 43]], "standalone weekly prices and per day");
eq([pounds(offer.total), offer.totalDay, offer.memberDay, pounds(offer.saveWeek), offer.savePercent], ["£18.95", 271, 71, "£13.96", 73], "newcomer offer total, per day and saving");
// Plan savings against buying separately (owner, 15 Dec 2026): separate price per period rounded down, percentage off rounded down.
eq(["week", "month", "year"].map((i) => [separateFor[i], planDeal[i].save, planDeal[i].percent]), [[1895, 1396, 73], [8211, 7012, 85], [98540, 88541, 89]], "plan savings against buying separately");
console.log("Per day check passed: Membership 71p, 39p, 27p a day; yearly saves 31% against monthly and 61% against weekly; allowances present for all 5 products; on their own £18.95 a week (£2.71 a day), Membership £4.99 a week saves £13.96 (73%); monthly 85% off, saving £70.12; yearly 89% off, saving £885.41.");
