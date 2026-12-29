// Client for the Tech.eu Funding Explorer API (https://funding.tech.eu/for-ai):
// European funding rounds, free to reuse under CC BY 4.0 with credit to
// "Tech.eu Funding Explorer" and a link to the page a figure came from.
//
// No key. Limits per IP: 120 requests a minute, 600 an hour, 2,000 a day. The
// client paces itself below the minute limit, waits out a short "retry-after",
// and stops (LimitReached) when it would have to wait longer than MAX_WAIT_S:
// callers keep what they have and carry on the next day.

const { fetchWithTimeout } = require('../http');

const API = 'https://funding.tech.eu/api/v1';
const CREDIT = 'Tech.eu Funding Explorer';
const LICENSE = 'CC BY 4.0';
const PER_MINUTE = 100;
const MAX_WAIT_S = 90;

class LimitReached extends Error {}

function createClient({ fetchFn = fetchWithTimeout, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), maxRequests = 400, now = () => Date.now() } = {}) {
  let recent = [];
  let used = 0;

  async function get(path) {
    for (let attempt = 0; attempt < 4; attempt++) {
      if (used >= maxRequests) throw new LimitReached(`request budget of ${maxRequests} used up`);
      recent = recent.filter((t) => now() - t < 60000);
      if (recent.length >= PER_MINUTE) await sleep(60000 - (now() - recent[0]) + 250);
      recent.push(now());
      used++;
      const res = await fetchFn(`${API}${path}`, { headers: { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' } });
      if (res.ok) return res.json();
      if (res.status === 429) {
        const wait = Number(res.headers.get('retry-after')) || 30;
        if (wait > MAX_WAIT_S) throw new LimitReached(`Tech.eu asks to wait ${wait}s`);
        await sleep(wait * 1000 + 250);
        continue;
      }
      if (res.status >= 500 && attempt < 2) {
        await sleep(3000 * (attempt + 1));
        continue;
      }
      throw Object.assign(new Error(`Tech.eu ${path.split('?')[0]}: HTTP ${res.status}`), { status: res.status });
    }
    throw new LimitReached('Tech.eu keeps rate-limiting');
  }

  // Follow nextCursor to the end; yields one page at a time.
  async function* pages(path, after = '') {
    for (;;) {
      const page = await get(`${path}${after ? `&after=${encodeURIComponent(after)}` : ''}`);
      if (!Array.isArray(page.data)) throw new Error('Tech.eu: unexpected response');
      yield page;
      if (!page.nextCursor || page.nextCursor === after || !page.data.length) return;
      after = page.nextCursor;
    }
  }

  return {
    // Every round dated from..today, newest first.
    rounds: (from) => pages(`/rounds?limit=100&from=${from}`),
    // Rounds added or removed since `since`, oldest first, from a stored cursor.
    // (`since` is required by the API even when a cursor is given.)
    changes: (since, after) => pages(`/changes?type=rounds&limit=100&since=${encodeURIComponent(since)}`, after),
    // Every round dated from..the day before `until`, newest first.
    roundsBefore: (from, until) => pages(`/rounds?limit=100&from=${from}&to=${new Date(Date.parse(until) - 864e5).toISOString().slice(0, 10)}`),
    // Who was bought or went public, newest first.
    exits: () => pages('/exits?limit=100'),
    company: (id) => get(`/companies/${encodeURIComponent(id)}`),
    used: () => used,
  };
}

// Country names as the rest of the dataset writes them.
const COUNTRY = { UK: 'United Kingdom', 'Türkiye': 'Turkey', 'Czech Republic': 'Czechia', US: 'United States', USA: 'United States' };
const country = (c) => (c ? COUNTRY[c] || c : '');

const httpUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '');

// Now and then a web address stands where the name belongs: "http://www.mynet.com" is Mynet.
const nameOf = (raw) => {
  const s = String(raw || '').trim(), m = /^(?:https?:\/\/(?:www\.)?|www\.)([a-z0-9-]+)\.[^\s]+$/i.exec(s);
  return m ? m[1][0].toUpperCase() + m[1].slice(1) : s;
};

// API round -> one row of data/funding.json.
function toRound(r) {
  const c = r.company || {};
  return {
    id: String(r.id),
    date: String(r.date || '').slice(0, 10),
    company: nameOf(c.name),
    country: country(c.country),
    city: c.city || '',
    sectors: (c.sectors || []).filter(Boolean),
    stage: r.stage && r.stage !== 'Other' ? r.stage : '',
    amountEur: r.amountEur > 0 ? Math.round(r.amountEur) : null,
    amount: r.amountNative > 0 ? r.amountNative : null,
    currency: r.amountNative > 0 ? r.currency || '' : '',
    investors: (r.investors || []).map((x) => String(x).trim()).filter(Boolean),
    url: httpUrl(r.pageUrl),
    companyId: String(c.id || ''),
    companyUrl: httpUrl(c.pageUrl),
    reportedBy: (r.source && r.source.domain) || '',
    source: CREDIT,
    ...(c.founded > 1900 ? { founded: Number(c.founded) } : {}),
  };
}

module.exports = { createClient, toRound, nameOf, country, LimitReached, API, CREDIT, LICENSE };
