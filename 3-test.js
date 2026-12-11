const P = require("./planner.js"); const assert = require("assert");
// date math
assert.strictEqual(P.dayDiff("2026-12-11", "2026-12-18"), 7);
assert.strictEqual(P.addDays("2026-12-30", 3), "2027-01-02");
// split keeps total
const s = P.split(7, { a: 3, b: 2, c: 1 }); assert.strictEqual(Object.values(s).reduce((x, y) => x + y, 0), 7);
// plan: harder + less confident gets more blocks than easy + confident
const exams = [{ name: "Maths", date: "2026-12-20", difficulty: 5, confidence: 1 }, { name: "English", date: "2026-12-20", difficulty: 2, confidence: 5 }];
const plan = P.buildPlan(exams, "2026-12-11", 4, {});
assert.strictEqual(plan.length, 9); // 11..19
const tot = {}; plan.forEach((d) => d.items.forEach((i) => (tot[i.subject] = (tot[i.subject] || 0) + i.blocks)));
assert.ok(tot.Maths > tot.English, JSON.stringify(tot));
// stress lowers load
const calm = P.buildPlan(exams, "2026-12-11", 4, { "2026-12-11": 1 })[0].blocks;
const stressed = P.buildPlan(exams, "2026-12-11", 4, { "2026-12-11": 5 })[0].blocks;
assert.ok(stressed < calm, `${stressed} < ${calm}`);
assert.ok(stressed >= 1);
// a lighter day appears after 5 study days
assert.ok(plan.some((d) => d.light));
// exam today or past is ignored; empty list gives empty plan
assert.deepStrictEqual(P.buildPlan([{ name: "X", date: "2026-12-11", difficulty: 3, confidence: 3 }], "2026-12-11", 3, {}), []);
// closer exam gets priority on the last day
const e2 = [{ name: "Soon", date: "2026-12-13", difficulty: 3, confidence: 3 }, { name: "Later", date: "2026-12-25", difficulty: 3, confidence: 3 }];
const d0 = P.buildPlan(e2, "2026-12-12", 4, {})[0]; const soon = d0.items.find((i) => i.subject === "Soon"); assert.ok(soon && soon.blocks >= 1);
// minutes: 4 blocks = 4*25 + 3*5 + 15
assert.strictEqual(P.dayMinutes(4), 130);
console.log("all tests passed");
