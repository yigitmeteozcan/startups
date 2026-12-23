// The model behind the raise radar: the odds that a startup announces a new
// round within some months, learned from every round known on a given day.
//
// One line per startup and month since its last round: did the next round come
// in this month? A logistic regression learns from those lines what goes with a
// "yes": how long ago the last round was, its size, how many there were before,
// how active the investors are, and how soon other startups with the same
// sector, country, city, stage and investors came back.
//
// That last part is where such models fool themselves: a startup must not be part
// of the average it is judged by. So all startups are split into five groups, and
// the averages for one group are counted from the other four.

const crypto = require('crypto');

const DAY = 86400000;
const MONTH = DAY * 30.44;
const LONGEST = 40; // months followed after a round
const ACTIVE = 25; // rounds that make an investor an active one
const GROUPS = 5;
const RIDGE = 10; // keeps weights small when little is known

const at = (day) => Date.parse(`${day}T00:00:00Z`);
const named = (r) => (r.investors || []).filter((x) => !/investors?$|angels?$|undisclosed/i.test(x));
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const last = (age) => Math.min(LONGEST - 1, Math.floor(age));

// Ridge logistic regression, Newton steps. rows[i][0] is always 1 and not held back.
function regress(rows, yes, ridge = RIDGE, steps = 8) {
  const d = rows[0].length, w = new Float64Array(d);
  for (let step = 0; step < steps; step++) {
    const g = new Float64Array(d), H = Array.from({ length: d }, () => new Float64Array(d));
    for (let i = 0; i < rows.length; i++) {
      const x = rows[i];
      let z = 0;
      for (let j = 0; j < d; j++) z += w[j] * x[j];
      const p = 1 / (1 + Math.exp(-z)), q = p * (1 - p), e = yes[i] - p;
      for (let j = 0; j < d; j++) {
        if (!x[j]) continue;
        g[j] += e * x[j];
        const Hj = H[j], a = q * x[j];
        for (let k = 0; k <= j; k++) Hj[k] += a * x[k];
      }
    }
    for (let j = 1; j < d; j++) { g[j] -= ridge * w[j]; H[j][j] += ridge; }
    H[0][0] += 1e-6;
    const L = H.map((r) => Float64Array.from(r)); // Cholesky, then two triangles
    for (let i = 0; i < d; i++) for (let j = 0; j <= i; j++) {
      let s = H[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-9)) : s / L[j][j];
    }
    const move = new Float64Array(d);
    for (let i = 0; i < d; i++) { let s = g[i]; for (let k = 0; k < i; k++) s -= L[i][k] * move[k]; move[i] = s / L[i][i]; }
    for (let i = d - 1; i >= 0; i--) { let s = move[i]; for (let k = i + 1; k < d; k++) s -= L[k][i] * move[k]; move[i] = s / L[i][i]; }
    let far = 0;
    for (let j = 0; j < d; j++) { w[j] += move[j]; far = Math.max(far, Math.abs(move[j])); }
    if (far < 1e-4) break;
  }
  return w;
}

// What a startup shares with others, and how much evidence an average needs.
const SHARED = {
  sector: [15, (r) => r.sectors || []],
  country: [15, (r) => [r.country || '']],
  city: [10, (r) => (r.city ? [`${r.city}, ${r.country}`] : [])],
  stage: [15, (r) => [r.stage || '']],
  investor: [4, (r, all) => [...new Set(all.flatMap(named))]],
};

const FACTS = ['', 'time', 'first months', 'long ago', 'second round', 'third round or more', 'size unknown', 'size', 'size squared', 'investors in the round', 'no investor named', 'sector', 'country', 'city', 'stage', 'investors on average', 'best investor', 'an active investor', 'rounds of its busiest investor this year'];

// companies: Map of key -> its rounds, oldest first. Only what happened before `day` is used.
function model(companies, day) {
  const spells = [];
  const seen = new Map(), lately = new Map();
  for (const [key, list] of companies) {
    const known = list.filter((r) => at(r.date) < day);
    const fold = parseInt(crypto.createHash('md5').update(String(key)).digest('hex').slice(0, 6), 16) % GROUPS;
    known.forEach((round, i) => {
      const next = known[i + 1], all = known.slice(0, i + 1);
      spells.push({ key, round, n: i + 1, fold, age: ((next ? at(next.date) : day) - at(round.date)) / MONTH, again: Boolean(next), with: Object.fromEntries(Object.entries(SHARED).map(([k, [, of]]) => [k, of(round, all)])) });
      for (const x of named(round)) {
        seen.set(x, (seen.get(x) || 0) + 1);
        if (at(round.date) >= day - 365 * DAY) lately.set(x, (lately.get(x) || 0) + 1);
      }
    });
  }
  const active = new Set([...seen].filter(([, n]) => n >= ACTIVE).map(([x]) => x));
  if (!spells.some((s) => s.again)) return { spells, active, base: [], open: [], chance: () => 0, share: () => 0, weights: null };

  // How often the next round comes in each month after a round, smoothed over three.
  const waiting = new Float64Array(LONGEST), came = new Float64Array(LONGEST);
  for (const s of spells) {
    const l = last(s.age);
    for (let m = 0; m < l; m++) waiting[m] += 1;
    waiting[l] += 0.5;
    if (s.again) came[l] += 1;
  }
  const base = Array.from(waiting, (_, m) => {
    let a = 0.5, b = 60;
    for (let k = Math.max(0, m - 1); k <= Math.min(LONGEST - 1, m + 1); k++) { a += came[k]; b += waiting[k]; }
    return a / b;
  });
  const upTo = [0];
  for (const x of base) upTo.push(upTo[upTo.length - 1] + x);

  // New rounds seen and expected, for every sector, country, … by group.
  const tally = new Map();
  const count = (id, s, expected) => { const t = tally.get(id) || [0, 0]; t[0] += s.again ? 1 : 0; t[1] += expected; tally.set(id, t); };
  for (const s of spells) {
    const expected = upTo[last(s.age)] + 0.5 * base[last(s.age)];
    for (const [k, list] of Object.entries(s.with)) for (const x of list) { count(`${k} ${x}`, s, expected); count(`${s.fold} ${k} ${x}`, s, expected); }
  }
  // Above 0: such startups came back sooner than the time alone says. 0: as usual.
  const share = (kind, x, fold) => {
    const [a, b] = tally.get(`${kind} ${x}`) || [0, 0], [c, d] = (fold >= 0 && tally.get(`${fold} ${kind} ${x}`)) || [0, 0], need = SHARED[kind][0];
    return Math.log((a - c + need) / (b - d + need));
  };
  for (const s of spells) {
    const r = s.round, size = r.amountEur ? Math.log10(r.amountEur) - 6 : 0, backers = named(r).length;
    const by = (k) => s.with[k].map((x) => share(k, x, s.fold)), investors = by('investor');
    s.x = [s.n === 2 ? 1 : 0, s.n >= 3 ? 1 : 0, r.amountEur ? 0 : 1, size, size * size, Math.min(backers, 6) / 3, backers ? 0 : 1, mean(by('sector')), mean(by('country')), mean(by('city')), mean(by('stage')),
      mean(investors), investors.length ? Math.max(...investors) : 0, named(r).some((x) => active.has(x)) ? 1 : 0, Math.log1p(Math.max(0, ...named(r).map((x) => lately.get(x) || 0)))];
  }
  const line = (s, m) => [1, Math.log(base[Math.min(LONGEST - 1, m)]), m < 6 ? 1 : 0, m >= 18 ? 1 : 0, ...s.x];

  const rows = [], yes = [];
  for (const s of spells) {
    const l = last(s.age);
    for (let m = 0; m <= l; m++) {
      if (m === l && !s.again && s.age - l < 0.5) continue; // half a month without news says little
      rows.push(line(s, m));
      yes.push(m === l && s.again ? 1 : 0);
    }
  }
  const weights = regress(rows, yes);
  const chance = (s, months) => {
    let none = 1;
    for (let k = 0; k < months; k++) {
      const x = line(s, Math.floor(s.age + k));
      let z = 0;
      for (let j = 0; j < x.length; j++) z += weights[j] * x[j];
      none *= 1 - 1 / (1 + Math.exp(-z));
    }
    return 1 - none;
  };
  return { spells, active, base, share, chance, weights };
}

module.exports = { model, regress, named, FACTS };
