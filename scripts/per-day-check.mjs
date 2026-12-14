// Checks the price per day and yearly savings shown on the plan cards (owner final prices, 14 Dec 2026).
import { perDayPence, j, suiteVs, saveOf } from "./pricing-lib.mjs";
const day = (p) => ["week", "month", "year"].map((i) => perDayPence(p[i], i));
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) { console.error(what + " failed: " + JSON.stringify(a)); process.exit(1); } };
eq(day(j.superchatPence), [43, 26, 16], "SuperChat per day");
eq(day(j.tierPence), [71, 43, 27], "tier per day");
eq(day(j.suitePence), [86, 56, 41], "Membership per day");
eq([saveOf(j.superchatPence).vsMonths.percent, saveOf(j.tierPence).vsMonths.percent, saveOf(j.suitePence).vsMonths.percent], [37, 36, 26], "yearly saving against monthly");
eq(["week", "month", "year"].map((i) => suiteVs(i).percent), [74, 72, 67], "Membership against buying separately");
console.log("Per day check passed: SuperChat 43p, 26p, 16p; tier 71p, 43p, 27p; Membership 86p, 56p, 41p.");
