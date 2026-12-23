// Gradient boosted trees for yes/no questions, small and without dependencies.
//
// Each tree corrects what the ones before got wrong. Numbers are sorted into at
// most 64 bins; "not known" is a bin of its own, and every split learns on which
// side it belongs. The same rows give the same trees: chance comes from a seed.

const BINS = 64;

function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Upper edges of the bins of one column, from a sample of its values.
function edges(col) {
  const step = Math.max(1, Math.floor(col.length / 40000)), s = [];
  for (let i = 0; i < col.length; i += step) if (!Number.isNaN(col[i])) s.push(col[i]);
  s.sort((a, b) => a - b);
  const out = [];
  for (let k = 1; k < BINS - 1; k++) { const v = s[Math.floor((k * s.length) / (BINS - 1))]; if (v !== undefined && v !== out.at(-1) && v !== s.at(-1)) out.push(v); }
  return out;
}

// cols: one Float32Array per fact; yes: 0 or 1 for each row; weight: how much a row counts.
function train(cols, yes, weight, { trees = 220, leaves = 15, rate = 0.03, ridge = 20, least = 300, rows = 0.7, facts = 0.6, seed = 1 } = {}) {
  const n = yes.length, F = cols.length, rnd = random(seed);
  const cuts = cols.map(edges);
  const bins = cols.map((col, f) => {
    const e = cuts[f], b = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const v = col[i];
      if (Number.isNaN(v)) continue; // bin 0
      let lo = 0, hi = e.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (v <= e[m]) hi = m; else lo = m + 1; }
      b[i] = lo + 1;
    }
    return b;
  });
  let sy = 0, sw = 0;
  for (let i = 0; i < n; i++) { sy += weight[i] * yes[i]; sw += weight[i]; }
  const start = Math.log(sy / (sw - sy));
  const score = new Float64Array(n).fill(start), g = new Float64Array(n), h = new Float64Array(n);
  const out = [], near = new Float64Array(2 * n), pick = new Int32Array(n);
  const histogram = (idx, use) => {
    const H = new Float64Array(F * BINS * 3), m = idx.length;
    for (let k = 0; k < m; k++) { const i = idx[k]; near[2 * k] = g[i]; near[2 * k + 1] = h[i]; }
    for (const f of use) {
      const b = bins[f], own = H.subarray(f * BINS * 3, (f + 1) * BINS * 3);
      for (let k = 0; k < m; k++) { const j = b[idx[k]] * 3; own[j] += near[2 * k]; own[j + 1] += near[2 * k + 1]; own[j + 2] += 1; }
    }
    return H;
  };
  const best = (leaf, use) => {
    let top = { gain: 1e-6 };
    const { G, S, N, H } = leaf, whole = (G * G) / (S + ridge);
    for (const f of use) {
      const at = f * BINS * 3, last = cuts[f].length + 1;
      const ng = H[at], nh = H[at + 1], nn = H[at + 2];
      let a = 0, b = 0, c = 0;
      for (let k = 1; k <= last; k++) {
        a += H[at + k * 3]; b += H[at + k * 3 + 1]; c += H[at + k * 3 + 2];
        for (const left of nn ? [true, false] : [false]) {
          const gl = a + (left ? ng : 0), hl = b + (left ? nh : 0), nl = c + (left ? nn : 0);
          if (nl < least || N - nl < least) continue;
          const gain = (gl * gl) / (hl + ridge) + ((G - gl) ** 2) / (S - hl + ridge) - whole;
          if (gain > top.gain) top = { gain, f, k, left };
        }
      }
    }
    return top;
  };
  for (let t = 0; t < trees; t++) {
    for (let i = 0; i < n; i++) { const p = 1 / (1 + Math.exp(-score[i])); g[i] = weight[i] * (p - yes[i]); h[i] = weight[i] * p * (1 - p); }
    let m = 0;
    for (let i = 0; i < n; i++) if (rnd() < rows) pick[m++] = i;
    const use = [];
    for (let f = 0; f < F; f++) if (rnd() < facts) use.push(f);
    if (!use.length) continue;
    const tree = []; // [fact, bin, unknown goes left, left, right, value]
    const make = (idx, H) => { let G = 0, S = 0; for (let k = 0; k < idx.length; k++) { G += g[idx[k]]; S += h[idx[k]]; } const leaf = { idx, H, G, S, N: idx.length, node: tree.length }; tree.push([-1, 0, 0, 0, 0, (-G / (S + ridge)) * rate]); leaf.split = best(leaf, use); return leaf; };
    const root = pick.slice(0, m), open = [make(root, histogram(root, use))];
    for (let made = 1; made < leaves; made++) {
      let at = -1;
      for (let k = 0; k < open.length; k++) if (open[k].split.f !== undefined && (at < 0 || open[k].split.gain > open[at].split.gain)) at = k;
      if (at < 0) break;
      const leaf = open[at], { f, k, left } = leaf.split, b = bins[f];
      const side = new Int32Array(leaf.idx.length);
      let nl = 0, nr = side.length;
      for (let q = 0; q < side.length; q++) { const i = leaf.idx[q], v = b[i]; if (v === 0 ? left : v <= k) side[nl++] = i; else side[--nr] = i; }
      const l = side.subarray(0, nl), r = side.subarray(nl).reverse(); // in the order of the rows
      const small = l.length < r.length ? l : r, Hs = histogram(small, use), Hb = leaf.H;
      for (let q = 0; q < Hb.length; q++) Hb[q] -= Hs[q];
      const L = make(l, small === l ? Hs : Hb), R = make(r, small === l ? Hb : Hs);
      tree[leaf.node] = [f, k, left ? 1 : 0, L.node, R.node, tree[leaf.node][5]];
      open.splice(at, 1, L, R);
    }
    for (let i = 0; i < n; i++) {
      let x = tree[0];
      while (x[0] >= 0) { const v = bins[x[0]][i]; x = tree[(v === 0 ? x[2] : v <= x[1]) ? x[3] : x[4]]; }
      score[i] += x[5];
    }
    // From here on the real numbers, not the bins.
    out.push(tree.map(([f, k, left, a, b, v]) => (f < 0 ? [-1, 0, 0, 0, 0, round(v)] : [f, k > cuts[f].length ? null : round(cuts[f][k - 1]), left, a, b, round(v)])));
  }
  return { start: round(start), trees: out };
}
const round = (x) => Number(x.toPrecision(6));

// The log odds for one row. `why`, when given, collects how much each fact moved it.
function predict(model, row, why) {
  let z = model.start;
  for (const tree of model.trees) {
    let x = tree[0];
    while (x[0] >= 0) {
      const v = row[x[0]], next = tree[(Number.isNaN(v) ? x[2] : x[1] === null || v <= x[1]) ? x[3] : x[4]];
      if (why) why[x[0]] += next[5] - x[5];
      x = next;
    }
    z += x[5];
  }
  return z;
}
const chance = (z) => 1 / (1 + Math.exp(-z));

module.exports = { train, predict, chance };
