// Open jobs at startups and technopark companies of Turkey: data/turkey-jobs.json, for
// docs/jobs.html.
//
// Not the longest list, the one to trust. A job is here only when
//   - it stands on the company's own careers page (src/open-jobs.js reads those pages, weekly),
//   - that page was read in the last 30 days, and
//   - we know the company: a round, a programme, founders out of a known company, or an
//     office in a technopark, each with its source in the other files.
// Left out: forms for anybody, agencies that look for people for others, and big companies
// with a branch in a technopark. Nothing is copied from LinkedIn or from job boards; for a
// startup that keeps its jobs on a board there is the link its own site gives (`elsewhere`).

const fs = require('fs');
const path = require('path');
const { ownJobs, ownPage, isTitle, plain, placeOf, HOME } = require('./open-jobs');
const { HIRING_DAYS } = require('./websites');
const { domainOf } = require('./data/unicorns');

const DAY = 86400000;
// Looks for people for other companies, sells to job seekers, or is the branch or the site of a group abroad.
const NOT_HERE = require('./data/not-hiring-here.json').sites;

const TEAMS = [
  ['Sales & Business', /\b(sales|satis|account (manager|executive)|business development|is gelistirme|partnerships?|channel|presales|pre-sales|country (manager|lead)|gtm|ihracat|export)\b/],
  ['Marketing & Growth', /\b(marketing|pazarlama|growth|seo|content|icerik|social media|sosyal medya|community|topluluk|reklam|ads|brand|marka|ugc|digital marketer|creator)\b/],
  ['Support & Customers', /\b(customer|musteri|support|destek|call center|cagri merkezi|implementation|onboarding)\b/],
  ['Data & AI', /\b(data(?!base)|veri|machine learning|makine ogrenmesi|ml|ai|yapay zeka|nlp|computer vision|deep learning|llm|scientists?|researchers?|arastirmaci|bi)\b/],
  ['Design & Art', /\b(designer|tasarimci(si)?|artist|animator|ui|ux|graphic|grafik|illustrator|art director|creative)\b/],
  ['Product & Projects', /\b(product (manager|owner|specialist|lead|director|analyst|operations)|project|proje|urun|scrum|producer|business analyst|is analisti|system analyst|studio lead|program manager|pmo)\b/],
  ['Finance, People & Office', /\b(finance|finans|accountant|accounting|muhasebe|muhasebeci|legal|hukuk|human resources?|insan kaynaklari|people|recruiter|talent|office|ofis\w*|operations|operasyon|assistant|asistan(i)?|mali isler|satin alma|transportation|secretary|sekreter(i)?)\b/],
  ['Hardware & Science', /\b(hardware|donanim|embedded|gomulu|electronics?|elektronik|elektrik|electrical|mechanical|mekanik|makine|rf|fpga|robotics?|optik|optical|elektro-optik|eo\/ir|cfd|termal|yapisal|aerospace|production|uretim|smd|technicians?|teknisyen(i)?|tekniker(i)?|kimya|biyo\w*|bio\w*|quality control|kalite kontrol|power electronics|cevre|lca|building|wrf|weather|genetics)\b/],
  ['Software', /\b(engineers?|engineering|it|information technology|bilgisayar|developers?|muhendis(i|leri)?|gelistirici(si)?|gelistirme|yazilim\w*|software|devops|sre|sdet|qa|test\w*|backend|frontend|full-?stack|architect|programmer|administrator|security|siber|soc|mdr|pentest|sizma|cto|sap|java|php|\.net|sql|cloud)\b/],
];
const teamOf = (title) => (TEAMS.find(([, re]) => re.test(plain(title))) || ['Other'])[0];
const isIntern = (title) => /\b(interns?|internship|stajyer(i|leri|ligi)?|staj|werkstudent|working student)\b/.test(plain(title));

// "KRİTİK SİSTEMLER SİSTEM MÜHENDİSİ" -> "Kritik Sistemler Sistem Mühendisi"; "IOS DEVELOPER" -> "iOS Developer".
const SHORT = new Set(['AI', 'ML', 'QA', 'UI', 'UX', 'IT', 'HR', 'BI', 'SQL', 'SAP', 'ERP', 'CRM', 'SEO', 'RF', 'CFD', 'FPGA', 'PCB', 'SMD', 'PHP', 'ABAP', 'SOC', 'MDR', 'GTM', 'EO', 'IR', 'WRF', 'NLP', 'LLM', 'PMO', '3D', '2D', 'IOT', 'AWS', 'BIM', 'CEO', 'CTO', 'GIS', 'PLC', 'VFX', 'US', 'UK', 'TV', 'B2B', 'R&D', 'ARGE']);
function tidy(title) {
  let t = String(title).replace(/^[^\p{L}\p{N}.(]+/u, '').replace(/\s+/g, ' ').trim();
  const words = t.split(' ');
  const turkish = /[çğıöşüÇĞİÖŞÜ]/.test(t);
  if (t.length > 6 && t === t.toLocaleUpperCase('tr') && /\p{Lu}{4}/u.test(t)) t = words.map((w) => (SHORT.has(w.replace(/[(),]/g, '')) || /^\./.test(w) ? w : w.replace(/\p{L}+/gu, (x) => (SHORT.has(x) ? x : x[0] + (turkish ? x.slice(1).toLocaleLowerCase('tr') : x.slice(1).toLowerCase()))))).join(' ');
  return t.replace(/\bIos\b|\bIOS\b/g, 'iOS').replace(/\bDevops\b|\bDEVOPS\b/g, 'DevOps');
}

const BOARD_PAGE = { greenhouse: (x) => `https://boards.greenhouse.io/${x}`, lever: (x) => `https://jobs.lever.co/${x}`, ashby: (x) => `https://jobs.ashbyhq.com/${x}`, workable: (x) => `https://apply.workable.com/${x}`, teamtailor: (x) => `https://${x}.teamtailor.com`, breezy: (x) => `https://${x}.breezy.hr`, recruitee: (x) => `https://${x}.recruitee.com`, smartrecruiters: (x) => `https://careers.smartrecruiters.com/${x}`, personio: (x) => `https://${x}.jobs.personio.com`, join: (x) => `https://join.com/companies/${x}`, bamboohr: (x) => `https://${x}.bamboohr.com/careers` };
const boardPage = (jb) => { const [name, slug] = String(jb || '').split(':'); return slug && BOARD_PAGE[name] ? BOARD_PAGE[name](slug) : ''; };

// A line about the company: whole sentences where they fit, else cut at a word.
function short(text, max = 170) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const end = t.slice(0, max + 1).lastIndexOf('. ');
  return end > 50 ? t.slice(0, end + 1) : `${t.slice(0, max).replace(/[\s,;:–-]+\S*$/, '')}…`;
}

// The jobs of one website as they are shown: [] when nobody read it lately.
function jobsOf(r, site, about, now) {
  if (!r || !(r.j > 0) || !r.ju || !ownPage(r.ju, site) || now - Date.parse(r.js || r.ja) >= HIRING_DAYS * DAY) return [];
  const seen = new Set();
  return (r.jl || (r.jt || []).map((t) => ({ t }))).flatMap((x) => {
    const [clean] = ownJobs([x.t], r.ju, about);
    if (!clean || !isTitle(clean)) return [];
    const title = tidy(clean), key = `${plain(title)}|${x.p || ''}`;
    if (seen.has(key)) return [];
    seen.add(key);
    const place = x.p || placeOf(title), away = place && !place.split(', ').some((x) => HOME.has(x));
    return [{ title, team: teamOf(title), ...(isIntern(title) ? { intern: true } : {}), ...(place ? { place } : {}), ...(away ? { abroad: true } : {}), ...(x.w ? { way: x.w } : {}), url: x.u && /^https?:\/\//.test(x.u) ? x.u : r.ju, ...(x.d ? { posted: x.d } : {}), ...(x.f ? { since: x.f } : {}) }];
  });
}

function buildJobs({ companies, parks = { parks: [], companies: [] }, alumni = { people: [], places: [] }, websites = {}, rounds = [], labels = {}, now = Date.now() }) {
  const land = new Map(parks.parks.map((p) => [p.id, p])), inTurkey = (id) => land.has(id) && land.get(id).country === 'Turkey';
  const by = new Map(), at = (d) => by.get(d) || by.set(d, { startups: [], firms: [] }).get(d);
  for (const c of companies) if (c.country === 'Turkey' && c.website && c.status !== 'inactive' && c.listed !== false && domainOf(c.website)) at(domainOf(c.website)).startups.push(c);
  for (const c of parks.companies) if (!c.mergedInto && c.website && domainOf(c.website) && c.parks.some(inTurkey)) at(domainOf(c.website)).firms.push(c);
  const placeName = new Map(alumni.places.filter((p) => p.country === 'Turkey').map((p) => [p.slug, p.name]));
  const mafia = new Map();
  for (const p of alumni.people) { const d = domainOf(p.website || ''), from = p.at.filter((a) => !a.intern && placeName.has(a.slug)).map((a) => a.slug); for (const k of [d, p.id].filter(Boolean)) if (from.length) mafia.set(k, [...new Set([...(mafia.get(k) || []), ...from])]); }
  const cityBy = new Map(rounds.filter((r) => r.city && r.website).map((r) => [domainOf(r.website), r.city]));

  const list = [], elsewhere = [];
  for (const [d, { startups, firms }] of by) {
    if (NOT_HERE[d] || firms.some((c) => c.business === 'large' || c.corporate || c.business === 'investor')) continue;
    const r = websites[d];
    const jobs = jobsOf(r, (startups[0] || firms[0]).website, [...startups, ...firms].map((c) => c.description || '').join(' '), now);
    const board = r && boardPage(r.jb);
    if (!jobs.length && !(board && startups.length)) continue;
    const s = startups.find((c) => !['turkeyraised', 'turkeyprograms'].includes(c.source)) || startups[0], f = firms[0], c = s || f;
    // Its last round, the programmes it went through, where its founders worked before, its park.
    const all = [...startups.flatMap((x) => x.rounds || []), ...firms.map((x) => x.raised).filter(Boolean)].filter((x) => x.date).sort((a, b) => (a.date < b.date ? 1 : -1));
    const round = all[0] && { date: all[0].date, ...(all[0].amountEur ? { amountEur: all[0].amountEur } : {}), ...(all[0].stage ? { stage: all[0].stage } : {}), ...(all[0].url ? { url: all[0].url } : {}) };
    const programs = [...new Set(startups.flatMap((x) => (x.source === 'turkeyraised' ? [] : x.source === 'turkeyprograms' ? [x.program] : [labels[x.source] || x.program])).filter(Boolean))];
    const from = [...new Set([d, ...startups.map((x) => x.id)].flatMap((k) => mafia.get(k) || []))].map((slug) => ({ slug, name: placeName.get(slug) }));
    const seats = [...new Set(firms.flatMap((x) => x.parks.filter(inTurkey)))].map((id) => ({ id, name: land.get(id).name }));
    const city = cityBy.get(d) || (s && s.extra && s.extra.city) || (seats[0] && land.get(seats[0].id).city) || '';
    const base = {
      name: c.name, ...(s ? { id: s.id } : {}), ...(f ? { park: f.id } : {}), what: short((f && f.description) || (s && s.description)), website: c.website, ...(city ? { city } : {}),
      ...(f && f.sector ? { sector: f.sector } : {}), ...(f && f.business === 'services' ? { services: true } : {}),
      proof: { ...(round ? { round } : {}), ...(programs.length ? { programs: programs.slice(0, 3) } : {}), ...(from.length ? { from: from.slice(0, 3) } : {}), ...(seats.length ? { parks: seats.slice(0, 2) } : {}) },
    };
    if (jobs.length) list.push({ ...base, startup: Boolean(s || (f && (f.raised || f.startup || f.incubator))), page: r.ju, checked: r.js || r.ja, jobs });
    else elsewhere.push({ ...base, url: board });
  }
  // One board, one line: a startup can have two addresses.
  const boards = new Map(elsewhere.map((x) => [x.url, x]));
  // The best known company first, then who opened a job last.
  const weight = (x) => (x.proof.round ? 4 : 0) + (x.proof.from ? 2 : 0) + (x.proof.programs ? 2 : 0) + (x.startup ? 1 : 0) - (x.services ? 1 : 0);
  const fresh = (x) => x.jobs.reduce((m, j) => (j.posted || j.since || '') > m ? (j.posted || j.since || '') : m, '');
  list.sort((a, b) => weight(b) - weight(a) || fresh(b).localeCompare(fresh(a)) || b.jobs.length - a.jobs.length || a.name.localeCompare(b.name));
  const others = [...boards.values()].sort((a, b) => weight({ ...b, startup: true }) - weight({ ...a, startup: true }) || a.name.localeCompare(b.name));
  const home = list.map((x) => x.jobs.filter((j) => !j.abroad)).filter((x) => x.length);
  return {
    checkedAt: list.reduce((m, x) => (x.checked > m ? x.checked : m), ''), companies: home.length, jobs: home.flat().length, internships: home.flat().filter((j) => j.intern).length,
    read: Object.keys(websites).length ? [...by.keys()].filter((d) => websites[d] && websites[d].ja).length : 0,
    list, elsewhere: others,
  };
}

const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return fallback; } };
function writeJobs(dir, { companies, websites, labels, now }) {
  const data = buildJobs({ companies, websites, labels, now, parks: readJson(path.join(dir, 'technoparks.json'), undefined), alumni: readJson(path.join(dir, 'alumni.json'), undefined), rounds: readJson(path.join(dir, 'turkey-rounds.json'), []) });
  const { list, elsewhere, ...head } = data, rows = (x) => (x.length ? `[\n${x.map((y) => JSON.stringify(y)).join(',\n')}\n]` : '[]');
  fs.writeFileSync(path.join(dir, 'turkey-jobs.json'), `${JSON.stringify(head).slice(0, -1)},\n"list":${rows(list)},\n"elsewhere":${rows(elsewhere)}}\n`);
  return head;
}

module.exports = { buildJobs, writeJobs, jobsOf, teamOf, isIntern, tidy, boardPage };
