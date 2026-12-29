const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { readJobs, sayNone, isTitle, placeOf } = require('../src/open-jobs');
const { buildJobs, teamOf, tidy, isIntern } = require('../src/turkey-jobs');
const { remember, pickSites } = require('../src/websites');
const { readEmptyCareers, pickCareers } = require('../src/browser-read');

const NOW = Date.parse('2026-12-29T12:00:00Z');

test('jobs: each with its own page, place, way of working and date', () => {
  const at = 'https://acme.com/careers';
  assert.deepEqual(readJobs('<a href="/careers/1"><h3>Backend Developer</h3><p>Istanbul</p><p>Hybrid</p></a><a href="/careers/2">Sales Manager</a>', at),
    [{ t: 'Backend Developer', u: 'https://acme.com/careers/1', p: 'Istanbul', w: 'hybrid' }, { t: 'Sales Manager', u: 'https://acme.com/careers/2' }]);
  assert.deepEqual(readJobs('<script type="application/ld+json">{"@type":"JobPosting","title":"Growth Lead","datePosted":"2026-12-01","url":"https://evil.example/x","jobLocationType":"TELECOMMUTE","jobLocation":{"address":{"addressLocality":"Ankara","addressCountry":"TR"}}}</script>', at),
    [{ t: 'Growth Lead', p: 'Ankara', w: 'remote', d: '2026-12-01' }], 'no link to somebody else');
  assert.deepEqual(readJobs('<h3>Yazılım Geliştirici</h3><p>İzmir, uzaktan</p><p>Hemen başvur</p><h3>Biz kimiz</h3><p>Ankara</p>', at), [{ t: 'Yazılım Geliştirici', p: 'Izmir', w: 'remote' }]);
  assert.equal(placeOf('Istanbul, Ankara, Izmir, Berlin, London'), '', 'a list of offices is no place of a job');
  assert.ok(sayNone('<p>Şu anda açık pozisyon bulunmamaktadır.</p>') && !sayNone('<p>Kariyer</p>'));
});

test('jobs: a form for anybody is no job, an internship with a field is', () => {
  for (const t of ['Staj Başvurusu', 'İş ve Staj İmkanları', 'General Application Engineer', 'Yönetici Görüşmesi', 'Internship Program', 'Lead with expertise', 'STAJ BAŞVURU FORMU', 'Uzman Ekip', 'İş/Staj Başvuru Formu', 'DevOps Üzerine Staj Deneyimi', 'Intern Announcements', 'Career Journey: From Internship to Expert', 'Okul, bölüm, staj türü ve tarihler']) assert.ok(!isTitle(t), t);
  for (const t of ['Stajyer Yazılım Mühendisi', 'Elektronik Donanım Stajyeri', 'Software Development Intern', 'Application Engineer', 'Solutions Architect', 'Senior Cloud Platform Engineer']) assert.ok(isTitle(t), t);
  assert.ok(isIntern('Grafik Tasarım Stajyeri') && !isIntern('Internal Auditor'));
  assert.equal(tidy('KRİTİK SİSTEMLER SİSTEM MÜHENDİSİ'), 'Kritik Sistemler Sistem Mühendisi');
  assert.equal(tidy('IOS DEVELOPER'), 'iOS Developer');
  for (const [t, team] of [['Sales Engineer', 'Sales & Business'], ['Machine Learning Engineer', 'Data & AI'], ['Game Artist', 'Design & Art'], ['Satış Uzmanı', 'Sales & Business'], ['Backend Developer', 'Software'], ['Gömülü Sistem Mühendisi', 'Hardware & Science'], ['Muhasebe Uzmanı', 'Finance, People & Office'], ['Product Owner', 'Product & Projects']]) assert.equal(teamOf(t), team, t);
});

const site = (more) => ({ at: '2026-12-29', s: 'ok', ja: '2026-12-29', js: '2026-12-29', j: 1, ju: 'https://acme.com/careers', jt: ['Data Engineer'], jl: [{ t: 'Data Engineer', p: 'Istanbul', f: '2026-12-20' }], ...more });
const acme = { id: 'x-acme', source: 'x', name: 'Acme', website: 'https://acme.com', description: 'Robots.', country: 'Turkey', rounds: [{ date: '2026-05-01', amountEur: 1e6, url: 'https://news.example/a' }] };

test('jobs in Turkey: once a company, with what shows that it is real', () => {
  const parks = { parks: [{ id: 'odtu', name: 'ODTÜ Teknokent', city: 'Ankara', country: 'Turkey' }], companies: [{ id: 'tp-acme', name: 'Acme', parks: ['odtu'], website: 'https://www.acme.com' }, { id: 'tp-big', name: 'Big', parks: ['odtu'], website: 'https://big.com', business: 'large' }] };
  const alumni = { places: [{ slug: 'peak', name: 'Peak', country: 'Turkey' }], people: [{ name: 'A', startup: 'Acme', website: 'https://acme.com', at: [{ slug: 'peak' }] }] };
  const build = (r, more = {}) => buildJobs({ companies: [acme], parks, alumni, websites: { 'acme.com': r, 'big.com': site({ ju: 'https://big.com/careers' }) }, labels: { x: 'Program X' }, now: NOW, ...more });
  const d = build(site());
  assert.deepEqual([d.companies, d.jobs, d.list.length], [1, 1, 1]);
  assert.deepEqual(d.list[0].proof, { round: { date: '2026-05-01', amountEur: 1e6, url: 'https://news.example/a' }, programs: ['Program X'], from: [{ slug: 'peak', name: 'Peak' }], parks: [{ id: 'odtu', name: 'ODTÜ Teknokent' }] });
  assert.deepEqual(d.list[0].jobs, [{ title: 'Data Engineer', team: 'Data & AI', place: 'Istanbul', url: 'https://acme.com/careers', since: '2026-12-20' }]);
  assert.equal(build(site({ js: '2026-11-20' })).jobs, 0, 'not read for 30 days');
  assert.equal(build(site({ ju: 'https://buyer.com/careers' })).jobs, 0, 'the page of another company');
  assert.equal(build(site({ jl: [{ t: 'Sales Manager', p: 'London' }] })).jobs, 0, 'a job abroad is kept, not counted');
  assert.equal(build(site(), { companies: [{ ...acme, status: 'inactive' }], parks: undefined }).jobs, 0);
  const board = build(site({ j: 0, jt: undefined, jl: undefined, jb: 'lever:acme' }));
  assert.deepEqual([board.jobs, board.elsewhere[0].url], [0, 'https://jobs.lever.co/acme']);
});

test('jobs: what the page said stays when it does not open, and a job keeps the day it was first seen', () => {
  const next = remember(site(), { s: 'ok', ja: '2027-01-05', jx: 1 }, Date.parse('2027-01-05'));
  assert.deepEqual([next.j, next.js], [1, '2026-12-29']);
  const again = remember(site(), { s: 'ok', ja: '2027-01-05', js: '2027-01-05', j: 2, ju: 'https://acme.com/careers', jl: [{ t: 'Data Engineer' }, { t: 'Designer' }] }, Date.parse('2027-01-05'));
  assert.deepEqual(again.jl.map((x) => x.f), ['2026-12-20', '2027-01-05']);
  const gone = remember(site(), { s: 'ok', ja: '2027-01-05', js: '2027-01-05', j: 0, jn: 1, ju: 'https://acme.com/careers' }, Date.parse('2027-01-05'));
  assert.deepEqual([gone.j, gone.jl], [0, undefined], 'the page says there is none');
  // A technopark company with a careers page is asked weekly, one without it once.
  const firm = (name) => ({ ...acme, id: name, name, website: `https://${name}.com`, atPark: true, noLine: false });
  const known = { at: '2026-12-28', s: 'ok', d: 'x', nm: '', c: '', q: 1, f: 0, fs: 1, a: 'x', pk: 'odtu', ja: '2026-12-10', jv: 1 };
  assert.deepEqual(pickSites([firm('withpage'), firm('without')], { 'withpage.com': { ...known, ju: 'https://withpage.com/kariyer', j: 0 }, 'without.com': known }, { now: NOW }).map((s) => s.domain), ['withpage.com']);
});

test('jobs: a careers page that is empty until its script runs is read in a browser', async () => {
  const sites = [{ domain: 'acme.com', url: 'https://acme.com/', want: { often: true } }], state = { 'acme.com': site({ j: 0, jt: undefined, jl: undefined }) };
  const page = (robots) => async (url) => ({ url, res: new Response(url.endsWith('robots.txt') ? robots : '<div id="root"></div>', { headers: { 'content-type': url.endsWith('robots.txt') ? 'text/plain' : 'text/html' } }) });
  const read = async () => `<html><body>${' '.repeat(200)}<a href="/careers/9">Product Designer</a></body></html>`;
  const closed = structuredClone(state);
  await readEmptyCareers(sites, closed, { chrome: 'x', read, visitFn: page('User-agent: *\nDisallow: /careers'), now: NOW });
  assert.equal(closed['acme.com'].j, 0, 'closed to programs');
  const stats = await readEmptyCareers(sites, state, { chrome: 'x', read, visitFn: page(''), now: NOW });
  assert.deepEqual([stats.hiring, state['acme.com'].jl], [1, [{ t: 'Product Designer', u: 'https://acme.com/careers/9', f: '2026-12-29' }]]);
  assert.equal(pickCareers(sites, state, 9, NOW).length, 0, 'not again this week');
  assert.equal(pickCareers(sites, { 'acme.com': site({ j: 0, jn: 1 }) }, 9, NOW).length, 0, 'it says there is none');
});

test('jobs: the published file holds only what the page promises', () => {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/turkey-jobs.json'), 'utf8'));
  assert.ok(d.jobs > 100 && d.companies > 40);
  assert.equal(new Set(d.list.map((x) => x.page)).size, d.list.length, 'a company once');
  for (const x of d.list) {
    assert.ok(Object.keys(x.proof).length, `${x.name}: nothing shows that it is real`);
    assert.match(x.checked, /^\d{4}-\d\d-\d\d$/);
    for (const j of x.jobs) { assert.match(j.url, /^https?:\/\//); assert.ok(!/@|linkedin\.com/i.test(`${j.title} ${j.url}`), `${x.name}: ${j.title}`); }
  }
  const html = fs.readFileSync(path.join(__dirname, '../docs/jobs.html'), 'utf8'), js = fs.readFileSync(path.join(__dirname, '../docs/jobs.js'), 'utf8');
  for (const [, id] of js.matchAll(/\$\("([\w-]+)"\)/g)) assert.ok(html.includes(`id="${id}"`), id);
  const only = [...html.matchAll(/data-only="(\w+)"/g)].map((m) => m[1]);
  for (const k of only) assert.match(js, new RegExp(`\\b${k}: \\(x`), k);
});

test('a button "Apply for X" is the job X, not one more, and a list number is no part of a title', () => {
  const { ownJobs } = require('../src/open-jobs');
  assert.deepEqual(ownJobs(['Apply for Production Engineer', '1. Muhasebe Asistanı'], 'https://x.example/careers', ''), ['Production Engineer', 'Muhasebe Asistanı']);
  assert.equal(placeOf('Full-Stack Software Engineer (Tashkent R&D Hub)'), 'Uzbekistan');
});
