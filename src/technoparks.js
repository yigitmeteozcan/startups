// Companies in Turkey's technoparks -> data/technoparks.json, from the lists the
// parks publish themselves. A technopark is an office with a tax break for R&D,
// not an accelerator: it picks no winners and puts no money in, and large firms
// sit there too. So these companies have a file and a list of their own and are
// never counted among the startups. Where one of them is also in a portfolio
// here, `companyId` says which one it is.
//
// Taken: name, park, sector, website, year founded, team size, and whether it is
// in the park's incubator. Left where it is: people, e-mail addresses, phone
// numbers, and the texts and logos of the parks. What a company says about itself
// comes from its own home page (src/websites.js).
//
// Read once a week, one page a second. Parks whose rules or robots.txt say no
// (Trabzon Teknokent, DEPARK) are left out.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { slugify } = require('./finalize');
const { decodeHtml } = require('./html');
const { toLines, readJson } = require('./funding');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const { applyWebsites } = require('./websites');

const HEADERS = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'text/html,application/json;q=0.9,*/*;q=0.5' };
const DAYS = 6; // the lists change slowly
const DETAILS = 400; // pages of single companies per run
const clean = (s) => decodeHtml(String(s ?? '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const day = (v) => new Date(v).toISOString().slice(0, 10);

// ── Names ─────────────────────────────────────────────────────────────────────
// "ACME YAZILIM VE BİLİŞİM TİCARET A.Ş. SARIYER ŞUBESİ" -> "Acme Yazılım", and just
// "Acme" where the website is acme.com.tr. The registered name is kept beside it.
const low = (s) => s.toLocaleLowerCase('tr-TR');
const up = (s) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
const plain = (s) => low(String(s)).replace(/[ıîâûçğöşüé]/g, (c) => 'iiaucgosue'['ıîâûçğöşüé'.indexOf(c)]).replace(/i̇/g, 'i');
const bare = (s) => plain(s).replace(/[^\p{L}\p{N}]/gu, '');
// What a firm does, as it stands in nearly every registered name.
const WORK = `Yazılım Yazılımları Teknoloji Teknolojisi Teknolojiler Teknolojileri Teknolojik Bilişim Bilgi Bilgisayar Danışmanlık Danışmanlığı Mühendislik Mühendisliği
Elektronik Elektrik Makine Makina Enerji Sistem Sistemi Sistemler Sistemleri Hizmet Hizmetler Hizmetleri Çözüm Çözümler Çözümleri Ürün Ürünler Ürünleri Eğitim Araştırma
Geliştirme Ar-Ge Arge Tasarım Tasarımı Yayıncılık Oyun Oyunları İletişim Medya Sağlık Medikal Tıbbi Savunma Havacılık Uzay Otomasyon Robotik Yapay Zeka Biyoteknoloji
Biyoteknolojik Biyoteknolojileri Biyomedikal İlaç Kimya Gıda Tarım Hayvancılık İnşaat Otomotiv Turizm Reklam Reklamcılık Pazarlama Yatırım Finans Finansal Ödeme Lojistik
Ulaşım Proje İnternet Mobil Dijital Akıllı Veri Siber Güvenlik Güvenliği Kontrol Donanım Telekomünikasyon Haberleşme Elektromekanik Mekatronik Mekanik İmalat Üretim
Endüstri Endüstriyel Çevre Malzeme İleri İnovasyon Görüntüleme Laboratuvar Test Analiz Ölçüm Ölçümleme İş Yönetim Yönetimi Organizasyon Perakende Mimarlık Stüdyo Animasyon
Kozmetik Tekstil Mobilya Emlak Gayrimenkul Sigorta İnsan Kaynakları İşlem Merkezi Simülasyon Nanoteknoloji Optik Raylı Denizcilik Madencilik Metal Plastik Ambalaj Matbaa
Ticari Uygulamaları Platformu Platform Sosyal Dağıtım Sanal Artırılmış Gerçeklik Temizlik Geri Dönüşüm Bilimsel Görsel Sinema Film Prodüksiyon Aracılık Taşımacılık Akaryakıt`.split(/\s+/);
const WORKS = new Map(WORK.map((w) => [bare(w), w]));
// The second half of a pair that reads badly when cut: "Bilgi | Teknolojileri".
const PAIR = new Set('Teknoloji Teknolojisi Teknolojiler Teknolojileri Sistemi Sistemler Sistemleri Hizmetleri Çözümleri Ürünleri Zeka Güvenliği Yönetimi Uygulamaları Platformu Kaynakları İşlem'.split(' ').map(bare));
const FORM = new Set('anonim limited ltd as a s sti sirket sirketi san sanayi sanayii tic ticaret dis ic ith ihr ithalat ihracat paz inc llc gmbh ve kollektif komandit'.split(' '));
const isForm = (w) => FORM.has(bare(w)) || /^(a\.?s|san|tic|ltd|sti|ve)(\.(tic|ve|san|as|a\.s|sti|ltd|dis))*\.?$/.test(plain(w));

// Capitals only: "I" may stand for ı or i. A word is only written small where that
// is clear: no I in it, or a letter that shows Turkish spelling, or a known word.
const KNOWN = new Map([...WORKS, ...'Yapı Altyapı Bakım Basım Yapım Yıldız Işık Akım Ayrıntı Bakır Kalıp Altın Yakıt Yanı Katı Atık Isı Tıp Kayıt Yalın Aydınlı Çınar Pınar Sarıyer Ankara'.split(' ').map((w) => [bare(w), w])]);
function readable(name) {
  const shouts = name === name.toLocaleUpperCase('tr-TR') && /\p{L}{4}/u.test(name);
  return name.split(' ').map((w, i) => {
    if (w !== w.toLocaleUpperCase('tr-TR')) return i && /^ve$/i.test(w) ? 've' : w;
    if (/^ve$/i.test(w) && i) return 've';
    if (KNOWN.has(bare(w)) && !/[./]/.test(w)) return KNOWN.get(bare(w));
    if (!shouts || /[\d.&]/.test(w) || w.length < 4 || (/I/.test(w) && !/[İŞĞÇÖÜ]/.test(w))) return w;
    return w.split('-').map((p) => up(low(p))).join('-');
  }).join(' ');
}
// The name without its legal form, and without the branch written behind it.
function withoutForm(legal) {
  let words = clean(legal).replace(/\s*[([](?!.*[)\]]\s*\S).*$/, '').replace(/([.,])(?=\p{L}{3})/gu, '$1 ').replace(/\s+[-–]\s*$/, '').split(' ');
  if (/^subesi$/.test(bare(words.at(-1)))) {
    const at = words.findIndex((w, i) => i && /^(anonim|limited|ltd|as|sti|sirketi)/.test(bare(w)));
    if (at > 0) words = words.slice(0, at);
  }
  while (words.length > 1 && isForm(words.at(-1))) words.pop();
  return words.join(' ').replace(/[\s,.&/-]+$/, '') || clean(legal);
}
function shortName(legal, website = '') {
  const full = withoutForm(legal);
  const words = full.split(' ');
  const does = (w) => WORKS.has(bare(w)) || /^\p{L}{2,6}\.$/u.test(w) || isForm(w);
  const site = bare(domainOf(website).split('.')[0]);
  if (site.length >= 3) for (let n = 1; n <= Math.min(5, words.length); n++) if (bare(words.slice(0, n).join('')) === site && !(n === 1 && does(words[0]))) return readable(words.slice(0, n).join(' '));
  let n = words.findIndex((w, i) => i && does(w));
  if (n < 0 || n > 4) return readable(words.length > 5 ? words.slice(0, 4).join(' ') : full);
  if (does(words[0]) && words.length <= 4) n = words.length;
  else if (WORKS.has(bare(words[n]))) n += words[n + 1] && PAIR.has(bare(words[n + 1])) ? 2 : 1;
  while (n > 1 && isForm(words[n - 1])) n--;
  return readable(words.slice(0, n).join(' ').replace(/[\s,.&/-]+$/, ''));
}

// Sole traders are listed under their own name. A line that is only a person is left
// out, and a person's name in front of or behind a company's is taken off.
const FIRST_NAMES = new Set(`abdullah abdulsamet adem ahmet akin alev ali alper arda arif asli atakan ayhan ayse aysegul aytac baris batuhan berk berkay betul beyza bilal bora bugra bulent burak burcu
busra cagatay cagri can caner cem cemal cengiz cihan deniz derya dilek dogan duygu ebru eda elif emin emine emrah emre ender engin enes ercan erdal erdem eren ergin erhan erkan erol ersin ertugrul esra
evren eyup fatih fatma ferhat feyza fikret furkan gizem gokce gokhan gul gulsah gurkan guven hakan hakki halil halit haluk hamza hande harun hasan hatice huseyin ibrahim ihsan ilhan ilker irem irfan ismail kaan kadir
kamil kazim kemal kerem koray kubra kursat levent lutfiye mahmut mehmet melih melike melis meltem mert merve mesut metin moise mose muhammed muhammet muharrem muhittin murat murtaza musa mustafa mutlu necati
nihat nilay nur nuri oguz oguzhan okan omer onur orhan osman ozan ozge ozgur ozlem ramazan recep saffet salih samet sedat seda selcuk selediye selim selin sema semih sena serdar serhat serkan sevgi sevil sibel sinan suat
suleyman sukru sumeyra sumeyye tamer taner tarik tayfun tolga tugay tugba tugce tuncay turgay turgut ubeyd ufuk ugur umit umut utku veysel volkan yakup yasemin yasin yavuz yigit yilmaz yunus yusuf zafer zehra zeki zeynep`.split(/\s+/));
const OWNERS = /kolekti?f|kollekti?f|adi ortakli|ve ortag/;
function withoutPeople(legal) {
  const text = clean(legal);
  const dash = text.match(/^((?:\p{L}+\.?\s+){1,3}\p{L}+)\s*[-–]\s*(\p{L}{3}.*)$/u);
  const isName = (w) => FIRST_NAMES.has(bare(w));
  if (dash && isName(dash[1].split(' ')[0]) && !dash[1].split(' ').some((w) => WORKS.has(bare(w)))) return dash[2];
  let words = text.split(' ');
  const owner = isName(words[0]);
  if (words.length <= 4 && isName(words[0]) && !words.some((w, i) => i && (WORKS.has(bare(w)) || isForm(w) || /cili|lik/.test(bare(w).slice(-6))))) return words.length > 1 ? '' : text;
  while (words.length > 3 && isName(words[0]) && !WORKS.has(bare(words[1])) && !isForm(words[1])) words = words.slice(isName(words[1]) && words.length > 4 ? 3 : 2);
  // "Tora Yazılım", out of all the partners' names around it.
  if (OWNERS.test(plain(text))) {
    const at = words.findIndex((w, i) => i && WORKS.has(bare(w)));
    if (at < 0 || /^ortak/.test(bare(words[at - 1]))) return '';
    let end = at + 1;
    while (end < words.length && (WORKS.has(bare(words[end])) || bare(words[end]) === 've')) end++;
    return words.slice(owner ? at - 1 : 0, end).join(' ').replace(/\s+ve$/i, '');
  }
  if (words.length === 3 && isName(words[1]) && !words.some((w) => WORKS.has(bare(w)) || isForm(w))) return words[0];
  return words.join(' ');
}

// Not taken over: "Industrial Design", as Teknopark İstanbul calls firms like Accenture.
const SECTORS = [
  ['Health & Biotech', /sağlık|medikal|tıbbi|biyo|ilaç|farma|health/], ['Defence', /savunma|defen[cs]e/], ['Aerospace', /havacılık|uzay|aviation|space/],
  ['Fintech & Insurance', /finans|bankacılık|sigorta|ödeme|fintech/], ['Food & Agriculture', /tarım|gıda|hayvancılık/], ['Energy', /enerji|energy/],
  ['Games & Media', /oyun|medya|games?$|animasyon/], ['Telecom & Hardware', /telekom|donanım|elektr|electronic|haberleşme/], ['Machines & Engineering', /makin[ea]|mühendisli|machinery|inşaat|otomotiv|robotik|otomasyon|mekatronik/],
  ['Materials & Chemistry', /malzeme|kimya|materials|chemistry|geri dönüşüm/], ['Marine', /marine|deniz/], ['Transport & Logistics', /ulaştırma|ulaşım|lojistik/],
  ['Retail', /perakende/], ['Research', /araştırma/], ['Software', /yazılım|software|bilgisayar|bilişim|bilgi |veri|siber|yapay/],
];
const sectorOf = (text) => (SECTORS.find(([, word]) => word.test(`${low(text || '')} ${String(text || '').toLowerCase()}`)) || [''])[0];
// Where the park gives none: the first line of business in the registered name.
function sectorFromName(legal) {
  const hits = withoutForm(legal).split(' ').slice(1).map((w) => SECTORS.find(([name, re]) => name !== 'Research' && re.test(low(`${w} `)))).filter(Boolean).map(([name]) => name);
  return new Set(hits).size < 4 ? hits[0] || '' : ''; // "software, medical, food, construction" says nothing
}

// Only a site of its own says something about the company.
function siteOf(value) {
  const text = clean(value).replace(/^https?:\/\/(?=https?:?\/\/)/i, '');
  if (!text || /\s|@/.test(text)) return '';
  let u;
  try { u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch (_) { return ''; }
  const host = u.hostname.replace(/^www\./, '').toLowerCase();
  if (!/^https?:$/.test(u.protocol) || u.username || !/\.[a-z]{2,}$/.test(host) || SHARED_HOSTS.has(host) || /teknopark|teknokent|bilisimvadisi/.test(host)) return '';
  return `${u.protocol}//${u.hostname}${u.pathname === '/' ? '' : u.pathname}`;
}

// ── The lists ─────────────────────────────────────────────────────────────────
const all = (re, html) => [...String(html).matchAll(re)];
const parse = {
  odtu: (json) => JSON.parse(json).map((c) => ({ legal: c.name, site: c.url })),
  ytu: (html) => all(/<a href="([^"]*)"[^>]*>\s*<div class="service-block_six-inner">[\s\S]*?service-block_six-text">([\s\S]*?)<\/div>/g, html).map((m) => ({ legal: m[2], site: m[1] })),
  bilisim: (html) => all(/<div class="ndr-grid-item"[^>]*>\s*(?:<a class="firma_link" href="([^"]*)"[^>]*>)?[\s\S]*?<h3>([\s\S]*?)<\/h3>/g, html).map((m) => ({ legal: m[2], site: m[1] })),
  istanbul: (html) => all(/<div class="item hideme( kulucka)? [^"]*">[\s\S]*?<span>([\s\S]*?)<\/span>\s*<i>([\s\S]*?)<\/i>/g, html).map((m) => ({ legal: m[2], sector: m[3], incubator: Boolean(m[1]) })),
  izmir: (html) => all(/<div class="tp-company-card"([^>]*)>/g, html).map((m) => {
    const at = (k) => (m[1].match(new RegExp(`data-company-${k}="([^"]*)"`)) || [])[1];
    return { legal: at('name'), sector: at('sector'), site: at('web') };
  }),
  erciyes: (html) => all(/<td class="column-1">([\s\S]*?)<\/td>\s*<td class="column-2">([\s\S]*?)<\/td>/g, html).map((m) => ({ legal: m[1], sector: m[2] })),
  gosb: (html) => all(/<a\s+href="(\/firmalar\/[^"]+)"\s+class="company-list__card( company-list__card--girisim-ofisi)?\s*"[\s\S]*?<h2>([\s\S]*?)<\/h2>/g, html).map((m) => ({ legal: m[3], page: m[1], incubator: Boolean(m[2]) })),
  gosbPage: (html) => ({ site: (html.match(/company-contact-bar__item--website"\s+href="([^"]*)"/) || [])[1] }),
  ari: (html) => String(html).split('custom-blue-gradient rounded-lg').slice(1).map((card) => ({
    legal: (card.match(/<span class="sr-only">([\s\S]*?) detaylarını/) || [])[1],
    short: (card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [])[1],
    page: (card.match(/href="(https:\/\/firmalar\.ariteknokent\.com\.tr\/companies\/[^"/]+)"/) || [])[1],
    site: (card.match(/href="([^"]+)"[^>]*>\s*<img[^>]*alt="Website"/) || [])[1],
    sector: (card.match(/bg-white text-blue-800">([\s\S]*?)<\/span>/) || [])[1],
  })).filter((c) => c.page),
  // The page names a manager and an e-mail address too: only these two are read.
  ariPage: (html) => {
    const at = (label) => clean((html.match(new RegExp(`${label}:</p>\\s*<p>([\\s\\S]*?)</p>`)) || [])[1]);
    const founded = Number((at('Kuruluş Tarihi').match(/\b(?:19|20)\d\d\b/) || [])[0]) || null;
    const team = at('Çalışan Sayısı');
    return { founded, team: /^\d{1,5}$/.test(team) && Number(team) ? Number(team) : null };
  },
};

const PARKS = [
  { id: 'odtu', name: 'ODTÜ Teknokent', city: 'Ankara', url: 'https://odtuteknokent.com.tr/tr/firmalar/tum-firmalar.php', read: async (get) => parse.odtu(await get('https://odtuteknokent.com.tr/assets/data/companies.json')) },
  { id: 'ytu', name: 'Yıldız Teknopark', city: 'Istanbul', url: 'https://www.yildizteknopark.com.tr/firmalarimiz', read: (get) => pages(get, (n) => `https://www.yildizteknopark.com.tr/firmalarimiz${n ? `?per_page=${n * 36}` : ''}`, parse.ytu) },
  { id: 'bilisim-kocaeli', name: 'Bilişim Vadisi Kocaeli', city: 'Kocaeli', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/kocaeli/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/kocaeli/')) },
  { id: 'bilisim-istanbul', name: 'Bilişim Vadisi İstanbul', city: 'Istanbul', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/istanbul/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/istanbul/')) },
  { id: 'bilisim-izmir', name: 'Bilişim Vadisi İzmir', city: 'Izmir', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/izmir/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/izmir/')) },
  { id: 'bilisim-baku', name: 'Bilişim Vadisi Bakü', city: 'Baku', country: 'Azerbaijan', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/baku/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/baku/')) },
  // Its bot check turns our reader away: the list is from one visit on 23 Dec 2026 and stays as it was.
  { id: 'istanbul', name: 'Teknopark İstanbul', city: 'Istanbul', url: 'https://www.teknoparkistanbul.com.tr/en/r&d-companies', read: async (get) => parse.istanbul(await get('https://www.teknoparkistanbul.com.tr/en/r&d-companies')) },
  { id: 'erciyes', name: 'Erciyes Teknopark', city: 'Kayseri', url: 'https://erciyesteknopark.com/firmalarimiz/', read: async (get) => parse.erciyes(await get('https://erciyesteknopark.com/firmalarimiz/')) },
  { id: 'izmir', name: 'Teknopark İzmir', city: 'Izmir', url: 'https://www.teknoparkizmir.com.tr/en/companies', read: async (get) => parse.izmir(await get('https://www.teknoparkizmir.com.tr/en/companies')) },
  { id: 'ari', name: 'İTÜ ARI Teknokent', city: 'Istanbul', url: 'https://firmalar.ariteknokent.com.tr/', read: (get) => pages(get, (n) => `https://firmalar.ariteknokent.com.tr/${n ? `?page=${n + 1}` : ''}`, parse.ari), page: (c) => c.page, detail: parse.ariPage },
  { id: 'gosb', name: 'GOSB Teknopark', city: 'Kocaeli', url: 'https://gosbteknopark.com/firmalar', read: (get) => pages(get, (n) => `https://gosbteknopark.com/firmalar${n ? `?page=${n}` : ''}`, parse.gosb), page: (c) => new URL(c.page, 'https://gosbteknopark.com').href, detail: parse.gosbPage },
];

// Page after page until one brings nothing new.
async function pages(get, urlOf, read, max = 60) {
  const out = [];
  const seen = new Set();
  for (let n = 0; n < max; n++) {
    const fresh = read(await get(urlOf(n))).filter((c) => !seen.has(c.page || `${c.legal}|${c.site}`));
    if (!fresh.length) break;
    for (const c of fresh) seen.add(c.page || `${c.legal}|${c.site}`);
    out.push(...fresh);
  }
  return out;
}

// ── One company, several parks ────────────────────────────────────────────────
// The same firm in two parks is one line with two parks. Two firms of one group
// that share a website stay two.
function entry(parkId, raw, seenAt) {
  const legalName = withoutPeople(raw.legal);
  const website = siteOf(raw.site);
  if (!legalName) return null;
  const short = withoutPeople(raw.short || '');
  const name = short ? readable(withoutForm(short)) : shortName(legalName, website);
  const sector = sectorOf(clean(raw.sector));
  return { name, legalName, sector: sector || sectorFromName(legalName), sectorFrom: sector ? 'park' : 'name', website, founded: raw.founded || null, team: raw.team || null, incubator: Boolean(raw.incubator), parks: [parkId], addedAt: seenAt };
}
const longKey = (c) => bare(withoutForm(c.legalName));
const firstWord = (c) => bare(c.name.split(' ')[0]);
function finder(list) {
  const byLong = new Map(), byDomain = new Map(), byName = new Map();
  const add = (c) => {
    if (!byLong.has(longKey(c))) byLong.set(longKey(c), c);
    byName.set(bare(c.name), [...(byName.get(bare(c.name)) || []), c]);
    const d = domainOf(c.website);
    if (d) byDomain.set(d, [...(byDomain.get(d) || []), c]);
  };
  list.forEach(add);
  // `apart`: another line of the same park is another firm, unless it has the same name.
  // One park writes the registered name, another just "Milsoft".
  const brandOnly = (c) => longKey(c) === bare(c.name);
  const find = (e, apart) => byLong.get(longKey(e)) || (byName.get(bare(e.name)) || []).find((c) => brandOnly(c) !== brandOnly(e)) || (byDomain.get(domainOf(e.website)) || []).find((c) => firstWord(c) === firstWord(e) && !(apart && c.parks.some((p) => e.parks.includes(p))));
  return { add, find };
}
function merge(a, b) {
  for (const k of ['website', 'founded', 'team']) if (!a[k] && b[k]) a[k] = b[k];
  if (b.sector && (!a.sector || (a.sectorFrom === 'name' && b.sectorFrom === 'park'))) { a.sector = b.sector; a.sectorFrom = b.sectorFrom; }
  if (longKey(b).length > longKey(a).length) a.legalName = b.legalName;
  a.incubator = a.incubator || b.incubator;
  a.parks = [...new Set([...a.parks, ...b.parks])];
  return a;
}
function together(entries) {
  const out = [];
  const seen = finder([]);
  for (const e of entries) {
    if (!e.name || e.name.length < 2) continue;
    const same = seen.find(e, true);
    if (same) { merge(same, e); continue; }
    const c = { ...e };
    out.push(c);
    seen.add(c);
  }
  return out;
}

const YOUNG_YEARS = 6;
const isYoung = (c, now) => c.incubator || (c.founded && c.founded >= new Date(now).getUTCFullYear() - YOUNG_YEARS);

// A park that cannot be read keeps what it had; a company that left its park
// stays in the file with the day it was gone.
async function updateTechnoparks({ rootDir, companies = [], now = new Date(), fetchFn = fetchWithTimeout, wait = 1000, parks = PARKS, force = false, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'technoparks.json');
  const before = readJson(file, { parks: [], companies: [] });
  const today = day(now);
  if (!force && before.checkedAt && Date.parse(today) - Date.parse(before.checkedAt) < DAYS * 86400000) return before;
  const old = new Map(before.companies.map((c) => [c.id, c]));
  const earlier = finder(before.companies);
  const pause = () => new Promise((r) => setTimeout(r, wait));
  const get = async (url) => {
    const res = await fetchFn(url, { headers: HEADERS });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${new URL(url).pathname}`);
    const text = await res.text();
    await pause();
    return text;
  };

  const kept = new Set();
  const read = await Promise.all(parks.map(async (park) => {
    const had = before.companies.filter((c) => c.parks.includes(park.id));
    try {
      const list = (await park.read(get)).filter((c) => clean(c.legal));
      if (list.length < Math.max(5, had.length / 2)) throw new Error(`only ${list.length} companies, ${had.length} before`);
      const entries = [];
      let left = DETAILS;
      for (const raw of list) {
        const e = entry(park.id, raw, today);
        if (!e) continue;
        const known = earlier.find(e);
        if (park.detail && known) merge(e, { ...known, parks: [], incubator: false });
        else if (park.detail && left-- > 0) {
          const more = await get(park.page(raw)).then(park.detail).catch(() => ({}));
          Object.assign(e, { website: e.website || siteOf(more.site), founded: more.founded || null, team: more.team || null });
        }
        entries.push(e);
      }
      return entries;
    } catch (err) {
      log(`::warning::${park.name} was not updated: ${err.message}`);
      kept.add(park.id);
      return had.map((c) => ({ ...c, parks: [park.id] }));
    }
  }));
  if (kept.size === parks.length) return before;

  const byDomain = new Map();
  for (const c of companies) { const d = domainOf(c.website); if (d && !SHARED_HOSTS.has(d) && !byDomain.has(d)) byDomain.set(d, c.id); }
  const taken = new Set();
  const list = together(read.flat()).map((e) => {
    let was = earlier.find(e);
    if (was && taken.has(was.id)) was = null;
    let id = was ? was.id : `tp-${slugify(e.name) || slugify(domainOf(e.website))}`;
    if (!was) for (let n = 2; taken.has(id) || old.has(id); n++) id = `${id.replace(/-\d+$/, '')}-${n}`;
    taken.add(id);
    const companyId = byDomain.get(domainOf(e.website)) || '';
    const out = { id, name: e.name, legalName: e.legalName, parks: e.parks, sector: e.sector, sectorFrom: e.sector ? e.sectorFrom : '', website: e.website || (was && was.website) || '', founded: e.founded || (was && was.founded) || null, team: e.team || (was && was.team) || null, incubator: e.incubator, young: false, companyId, addedAt: (was && was.addedAt) || today };
    out.young = Boolean(isYoung(out, now));
    return out;
  });
  const gone = before.companies.filter((c) => !taken.has(c.id)).map((c) => ({ ...c, leftAt: c.leftAt || today }));
  const out = {
    checkedAt: today,
    parks: parks.map((p) => ({ id: p.id, name: p.name, city: p.city, country: p.country || 'Turkey', url: p.url, companies: list.filter((c) => c.parks.includes(p.id)).length })),
    companies: [...list, ...gone].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  };
  saveTechnoparks(rootDir, out);
  log(`   Technoparks: ${list.length.toLocaleString()} companies in ${parks.length} parks, ${list.filter((c) => c.young).length} young ones, ${list.filter((c) => c.companyId).length} also in a portfolio here${kept.size ? `; not read this time: ${[...kept].join(', ')}` : ''}.`);
  return out;
}

// For src/websites.js: the same kind of record as a startup, so that the nightly
// check opens these websites too.
const asSites = (data) => data.companies.filter((c) => c.website).map((c) => ({ id: c.id, name: c.name, website: c.website, description: '', country: 'Turkey', social: {} }));

// The newest funding round of a company: a round in Turkey under the same name.
// "Apollo" is not "Apollo IOT", and a short name with a generic word cut off
// ("Turan Teknoloji") could be anybody, so those stay unmatched.
const COMMON = /\b(yazilim|teknolojileri|teknoloji|bilisim|technologies|technology|software|games?|ai|inc)\b/g;
function matchRounds(companies, rounds) {
  const core = (name) => bare(plain(name).replace(/[^a-z0-9]+/g, ' ').replace(COMMON, ' '));
  const byName = new Map();
  const add = (key, c) => key && byName.set(key, new Set([...(byName.get(key) || []), c]));
  for (const c of companies) {
    add(bare(c.name), c);
    if (core(c.name).length > 5) add(`~${core(c.name)}`, c);
  }
  const only = (key) => { const hit = byName.get(key); return hit && hit.size === 1 ? [...hit][0] : null; };
  const out = new Map();
  for (const r of rounds) {
    if (r.country !== 'Turkey' || !r.date || bare(r.company).length < 4) continue;
    const c = only(bare(r.company)) || only(`~${core(r.company)}`);
    if (c) out.set(c.id, [...(out.get(c.id) || []), r]);
  }
  for (const list of out.values()) list.sort((a, b) => b.date.localeCompare(a.date));
  return out;
}

// What a company's home page says about it, without contact details, and nothing
// at all when the page is still the template it was made from.
const EMPTY_PAGE = /yapım aşama|under construction|coming soon|wordpress theme|lorem ipsum|just another wordpress/i;
function aboutText(text) {
  if (EMPTY_PAGE.test(text || '')) return '';
  return String(text || '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '').replace(/(\+90|\b0)[\s(]*[2-58]\d\d[\s)]*\d{3}[\s-]*\d{2}[\s-]*\d{2}\b/g, '').replace(/\s+/g, ' ').trim();
}

// How the company writes its own name: "CORMIND" in the register, "Cormind" on its
// website. Only another spelling of the same letters, never another name.
function spelled(name, texts) {
  const words = name.split(' ').length;
  for (const text of texts) {
    const all = String(text || '').split(/[\s,;:|–—()“”"]+/).map((w) => w.replace(/[.'’!?]+$|['’].*$/g, '')).filter(Boolean);
    for (let i = 0; i + words <= all.length; i++) {
      const said = all.slice(i, i + words).join(' ');
      if (bare(said) === bare(name) && said !== said.toLocaleUpperCase('tr') && said !== said.toUpperCase() && !/(^| )\p{Ll}/u.test(said) && !(/[çğışöü]/i.test(name) && !/[çğışöü]/i.test(said))) return said;
    }
  }
  return name;
}

// Puts on what is known today: the startup here with the same website, how old the
// company is by now, and what its own home page says about it.
function completeTechnoparks(rootDir, companies, websites, rounds = []) {
  const file = path.join(rootDir, 'data', 'technoparks.json');
  const data = readJson(file, null);
  if (!data || !data.companies) return null;
  const byDomain = new Map();
  for (const c of companies) { const d = domainOf(c.website); if (d && !SHARED_HOSTS.has(d) && !byDomain.has(d)) byDomain.set(d, c); }
  const sites = asSites(data);
  applyWebsites(sites, websites);
  const said = new Map(sites.map((c) => [c.id, c]));
  const raised = matchRounds(data.companies, rounds);
  data.companies = data.companies.map(({ description, linkedin, websiteStatus, raised: _, ...c }) => {
    const [last] = raised.get(c.id) || [];
    const s = said.get(c.id) || {};
    const twin = byDomain.get(domainOf(c.website));
    const about = aboutText((twin && twin.description) || s.description);
    return {
      ...c,
      name: spelled(c.name, [twin && twin.name, s.description, last && last.company]),
      companyId: twin ? twin.id : '',
      young: Boolean(isYoung(c, data.checkedAt)),
      ...(about ? { description: about } : {}),
      ...(last ? { raised: { date: last.date, amountEur: last.amountEur || null, stage: last.stage || '', url: last.url, rounds: raised.get(c.id).length } } : {}),
      ...(s.social && s.social.linkedin ? { linkedin: s.social.linkedin } : {}),
      ...(s.websiteStatus && s.websiteStatus !== 'ok' ? { websiteStatus: s.websiteStatus } : {}),
    };
  });
  saveTechnoparks(rootDir, data);
  return data;
}

function saveTechnoparks(rootDir, data) {
  const text = `{"checkedAt":${JSON.stringify(data.checkedAt)},\n"parks":${toLines(data.parks).trim()},\n"companies":${toLines(data.companies).trim()}}\n`;
  fs.writeFileSync(path.join(rootDir, 'data', 'technoparks.json'), text);
}

module.exports = { aboutText, spelled, matchRounds, updateTechnoparks, completeTechnoparks, asSites, saveTechnoparks, parse, shortName, withoutForm, withoutPeople, readable, sectorOf, sectorFromName, siteOf, together, entry, PARKS };
