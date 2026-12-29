"use strict";
// The lists carry a startup without its links, picture and records: that is
// data/list.json. The rest comes from small files (d/<n>.json) for the few that
// somebody looks at, or from the full dataset for a big export. Used by the
// explorer, the thesis page and the startup pages, and by the build in Node.

(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Whole = api;
})(typeof self !== "undefined" ? self : this, (root) => {
  const SHARDS = 1024;
  const FIELDS = ["id", "name", "source", "description", "tags", "country", "location", "region", "year", "website", "program", "founders", "status", "stage", "teamSize", "teamSizeRange", "isHiring", "isUnicorn", "isExit", "isBCorp",
    "alsoIn", "sameAs", "formerNames", "nameOriginal", "websiteStatus", "websiteMovedTo", "newSince", "topCompany", "totalRaised", "rounds", "raiseSoon", "notStartup", "delistedAt", "delisted", "acquirer", "acquiredYear", "rise", "openRoles", "jobsUrl"];
  const MANY = 90; // more than this at once: the full dataset is quicker

  // Which small file a startup is in: FNV-1a of its id.
  function shardOf(id) {
    let n = 0x811c9dc5;
    for (const ch of String(id)) n = Math.imul(n ^ ch.codePointAt(0), 0x01000193) >>> 0;
    return n % SHARDS;
  }

  function open({ fields, rows }) {
    return rows.map((r) => {
      const c = { lean: true };
      for (let i = 0; i < r.length; i++) if (r[i] !== 0) c[fields[i]] = r[i];
      if (c.founders) c.founders = c.founders.map((f) => (Array.isArray(f) ? { name: f[0], ...(f[1] ? { role: f[1] } : {}), ...(f[2] ? { active: false } : {}) } : { name: f }));
      if (c.delisted) { c.listed = false; delete c.delisted; }
      return c;
    });
  }

  const files = new Map();
  function shard(n) {
    if (!files.has(n)) {
      const p = fetch(`d/${n}.json`, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
      p.catch(() => files.delete(n)); // try again next time
      files.set(n, p);
    }
    return files.get(n);
  }
  const one = (id) => shard(shardOf(id)).then((list) => list.find((c) => c.id === id) || null);

  function fill(c, all) {
    if (!c.lean || !all) return;
    Object.assign(c, all);
    delete c.lean;
  }

  // Completes the records in place. What can't be loaded stays as it is.
  async function whole(list) {
    const need = list.filter((c) => c && c.lean && c.id);
    if (!need.length) return false;
    if (need.length > MANY) {
      const all = await root.UI.load("all.json", (x) => new Map(x.map((c) => [c.id, c])));
      for (const c of need) fill(c, all.get(c.id));
    } else {
      await Promise.all(need.map((c) => one(c.id).then((x) => fill(c, x)).catch(() => {})));
    }
    return true;
  }

  return { shardOf, open, one, fill, whole, SHARDS, FIELDS };
});
