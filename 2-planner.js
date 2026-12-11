// ExamSprint planner. Pure functions, no dependencies. Used by index.html and tests.
(function (root) {
  const FOCUS = 25, SHORT = 5, LONG = 15;

  function dayDiff(a, b) { // whole days from date a to date b (YYYY-MM-DD)
    const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }
  function addDays(d, n) {
    const p = d.split("-").map(Number), t = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
    return t.toISOString().slice(0, 10);
  }
  // Share of the daily hours to use. High stress lowers the load, never below 40%.
  function loadFactor(stress) {
    if (stress >= 5) return 0.4;
    if (stress === 4) return 0.6;
    if (stress === 3) return 0.85;
    return 1;
  }
  function weights(exams, day) {
    const w = {};
    exams.forEach((e) => {
      const left = dayDiff(day, e.date);
      if (left < 1) return; // exam today or past: no new study for it
      // harder and less confident subjects first; closer exams get more
      w[e.name] = (e.difficulty * (6 - e.confidence)) / Math.sqrt(left);
    });
    return w;
  }
  // largest remainder split of n blocks by weight
  function split(n, w) {
    const names = Object.keys(w), total = names.reduce((s, k) => s + w[k], 0);
    const out = {};
    if (!names.length || n <= 0) return out;
    const raw = names.map((k) => ({ k, v: (n * w[k]) / total }));
    let used = 0;
    raw.forEach((r) => { out[r.k] = Math.floor(r.v); used += out[r.k]; });
    raw.sort((a, b) => (b.v - Math.floor(b.v)) - (a.v - Math.floor(a.v)));
    for (let i = 0; used < n; i++, used++) out[raw[i % raw.length].k]++;
    names.forEach((k) => { if (out[k] === 0) delete out[k]; });
    return out;
  }
  // stress: object {date: 1..5}. Default 2 (fine).
  function buildPlan(exams, today, hoursPerDay, stress) {
    stress = stress || {};
    const valid = exams.filter((e) => e.name && e.date && dayDiff(today, e.date) >= 1);
    if (!valid.length) return [];
    const last = valid.reduce((m, e) => (e.date > m ? e.date : m), valid[0].date);
    const days = [];
    let run = 0; // consecutive study days
    for (let d = today; dayDiff(d, last) >= 1; d = addDays(d, 1)) {
      const lf = loadFactor(stress[d] || 2);
      let cap = hoursPerDay * 60 * lf;
      let rest = false;
      if (run >= 5) { cap *= 0.5; rest = true; run = 0; } else run++; // lighter day after 5 in a row
      const blocks = Math.floor(cap / (FOCUS + SHORT));
      const plan = split(blocks, weights(valid, d));
      const items = Object.keys(plan).map((k) => ({ subject: k, blocks: plan[k] }));
      const examToday = exams.filter((e) => e.date === d).map((e) => e.name);
      days.push({ date: d, blocks: items.reduce((s, i) => s + i.blocks, 0), items, light: rest, stress: stress[d] || 2, examTomorrow: valid.filter((e) => e.date === addDays(d, 1)).map((e) => e.name), examToday });
    }
    return days;
  }
  // minutes of a day's schedule including breaks (long break every 4th block)
  function dayMinutes(blocks) {
    let m = 0;
    for (let i = 1; i <= blocks; i++) m += FOCUS + (i % 4 === 0 ? LONG : SHORT);
    return m;
  }
  const api = { buildPlan, dayDiff, addDays, loadFactor, split, weights, dayMinutes, FOCUS, SHORT, LONG };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Planner = api;
})(typeof window !== "undefined" ? window : globalThis);
