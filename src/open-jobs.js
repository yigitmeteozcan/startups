// Who is hiring, as their own website says it. The daily website check follows the
// link to a startup's careers page ("/careers", "/kariyer", "careers.acme.com") and reads
// which jobs are open there. A careers page alone proves nothing: most stay up with the
// line "no open positions right now". So only a named job counts, and it must be
//
//   - marked as a job for search engines (schema.org JobPosting), or
//   - a link below the careers page, or to a job board, whose text is a job title, or
//   - a heading that is a job title, on a page that also asks people to apply.
//
// A form for anybody ("Staj Başvurusu", "General application") is no open job either.
//
// Kept per site: how many (j), the page (ju), a few titles (jt), the day (ja), and the
// job board it uses (jb); and each job (jl) with its title (t), its own page (u), the
// place (p) and way of working (w) that stand next to it, the day it was posted (d)
// and the day we first saw it (f). No names, no e-mail addresses.

const { cleanText } = require('./clean');

const plain = (s) => String(s).toLocaleLowerCase('tr').normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
const PAGE = /^(careers?|jobs?|join-?us|join-?(the-|our-)?team|work-?with-?us|work-?at-?.{2,20}|open-?(positions|roles|jobs)|we-?are-?hiring|hiring|vacancies|kariyer(im|imiz|-firsatlari)?|acik-?pozisyonlar(imiz)?|is-?ilanlari|is-?firsatlari|bize-?katil(in)?|ekibimize-?katil(in)?|ekibe-?katil|insan-?kaynaklari|karriere|jobs-?karriere|stellenangebote|empleo|trabaja-?con-?nosotros|recrutement|lavora-?con-?noi|vagas|trabalhe-?conosco)$/;
const BOARDS = [
  ['greenhouse', /(?:boards|job-boards)(?:\.eu)?\.greenhouse\.io\/(?:embed\/job_board\?for=)?([\w-]+)/i], ['lever', /jobs(?:\.eu)?\.lever\.co\/([\w.-]+)/i], ['ashby', /jobs\.ashbyhq\.com\/([\w.%-]+)/i],
  ['workable', /apply\.workable\.com\/([\w-]+)/i], ['teamtailor', /([\w-]+)\.teamtailor\.com/i], ['breezy', /([\w-]+)\.breezy\.hr/i], ['recruitee', /([\w-]+)\.recruitee\.com/i],
  ['smartrecruiters', /(?:careers|jobs)\.smartrecruiters\.com\/([\w-]+)/i], ['personio', /([\w-]+)\.jobs\.personio\.(?:de|com)/i], ['join', /join\.com\/companies\/([\w-]+)/i], ['bamboohr', /([\w-]+)\.bamboohr\.com/i],
];
const NOT_A_BOARD = /^(www|app|api|assets|embed|static|cdn|help|support|j|widget|script|resources?)$/i;

// The words a job title is made of, in English and Turkish.
const ROLE = /\b(engineers?|developers?|designers?|managers?|analysts?|scientists?|specialists?|architects?|consultants?|interns?|internship|representatives?|assistants?|directors?|officers?|recruiters?|accountants?|marketers?|strategists?|producers?|artists?|animators?|testers?|administrators?|coordinators?|researchers?|technicians?|operators?|editors?|writers?|head of|lead|devops|sdet|sre|product owner|scrum master|account executives?|muhendis(i|leri)?|gelistirici(si)?|yazilimci|tasarimci(si)?|uzman(i|lari)?|yonetici(si)?|mudur(u)?|analist(i)?|stajyer(i)?|staj|danisman(i)?|temsilci(si)?|sorumlu(su)?|teknisyen(i)?|tekniker(i)?|operator(u)?|asistan(i)?|direktor(u)?|koordinator(u)?|arastirmaci|muhasebeci|entwickler(in)?|ingenieur(in)?|werkstudent(in)?|praktikant(in)?)\b/;
const NOT_A_JOB = /\?|!|\b(our|your|we|you|us|how|why|what|meet|read|learn|see|all|view|browse|become|find|blog|news|solutions?(?! (engineer|architect|consultant|manager|specialist|developer))|platform(?! (engineer|developer|architect|lead|manager))|software for|for (developers|engineers|designers|managers|marketers)|bizim|nasil|neden|tum|hakkinda|cozum(ler|leri)?|yonetim (kurulu|sistemi)|dna|olarak|calismak)\b/;
// A form for anybody, a talk about the job, a programme: nothing that is open now.
const GENERAL = /(basvuru|\bapplications?\b(?! (engineer|developer|specialist|architect|support|manager|scientist|security))|imkan|firsat|olanak|deneyim(i|ler)|interview|mulakat|gorusme(si)?$|tiklay|duyuru|ilanin|yetistirme|universit|ekibimize|aramiza|\bekip$|program(i|lari|imiz)?$|\binterns and\b|\blead (with|and)\b|\band lead$|\bis (ve|veya|\/|&) staj|['’](de|da|te|ta) staj$|^staj\b|^genel\b|^internships?( at .*)?$|general|spontaneous|speculative|talent (pool|community)|\bannouncements?\b|^career journey|^teaching\b|\bstaj turu\b)/;
const NONE = /(no (current |open )?(open )?(positions?|jobs?|roles?|vacanc(y|ies)|openings?)( are)?( currently| available| open| at the| right)|(currently|right now),? (we )?(have|there are) no|not (currently )?hiring|acik (bir )?pozisyon(umuz)? (bulunmamak|yok)|acik (is )?ilan(imiz)? (bulunmamak|yok)|keine offenen stellen)/;
const APPLY = /\b(apply|basvur|hemen basvur|bewerben|postuler|candidatar)/;

const isTitle = (text) => { const t = plain(text).trim(); return t.length >= 5 && t.length <= 80 && t.split(/\s+/).length <= 10 && ROLE.test(t) && !NOT_A_JOB.test(t) && !GENERAL.test(t) && !/[.:]$/.test(t); };
const inner = (html) => cleanText(String(html).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, '\n')).split(/\s*\n\s*/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
const links = (html, base) => [...html.matchAll(/<a\b([^>]*?\s)?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]{0,3000}?)<\/a>/gi)].flatMap(([, , href, body]) => {
  try { const u = new URL(href.replace(/&amp;/g, '&'), base); return /^https?:$/.test(u.protocol) ? [{ u, body }] : []; } catch (_) { return []; }
});

// What a startup's site said, as it is shown: its own jobs, not those a job site lists for others.
const JOB_SITE = /\b(job|jobs|career|careers|internships?|talents?|recruit\w*|hiring|freelanc\w*|kariyer|is ilan\w*)\b/;
const ownJobs = (titles, page, about) => (JOB_SITE.test(plain(about)) && /^\/(\w\w\/)?(jobs|is-?ilanlari)\b/.test(plain(new URL(page).pathname)) ? []
  : (titles || []).map((t) => t.replace(/^[\s:–-]+/, '').replace(/^job location\s*:\s*/i, '').replace(/^apply (for|to)\s*:?\s+/i, '').replace(/^\d{1,2}\.\s+/, '').replace(/\s+(arıyoruz|aranıyor)$/i, '').trim()).filter((t) => t && !NOT_A_JOB.test(plain(t)) && !GENERAL.test(plain(t))));

// The page is on the startup's own address (jobs.a.com, a.ai for a.com), not on that of the firm that bought it.
const brand = (url) => { try { return new URL(url).hostname.replace(/^www\./, '').split('.').slice(-3); } catch { return []; } };
const ownPage = (page, site) => {
  const [a, b] = [brand(page), brand(site)];
  return b.slice(0, -1).some((x) => x.length > 3 && a.slice(0, -1).includes(x)) || (b.length > 1 && `.${a.join('.')}`.endsWith(`.${b.join('.')}`));
};

function boardOf(text) {
  for (const [name, re] of BOARDS) { const m = re.exec(text); if (m && !NOT_A_BOARD.test(m[1])) return `${name}:${m[1]}`; }
  return '';
}

// Where a home page sends people who look for a job: its own page, else a job board.
function jobsPage(html, home, own) {
  let page = '';
  for (const { u } of links(html, home)) {
    if (!own(u.hostname)) continue;
    const parts = plain((() => { try { return decodeURIComponent(u.pathname); } catch (_) { return u.pathname; } })()).replace(/\.(html?|php|aspx?)$/, '').split('/').filter(Boolean);
    const sub = u.hostname.split('.')[0];
    if (PAGE.test(parts[parts.length - 1] || '') || (!parts.length && /^(careers?|jobs|kariyer|karriere)$/.test(sub))) { u.hash = ''; if (!page || u.href.length < page.length) page = u.href; }
  }
  return { page, board: boardOf(html) };
}

// Where a job is and how one works there, only from words that stand next to it.
const CITIES = [['Istanbul', /\b(istanbul|maslak|levent|kadikoy|besiktas|sariyer|atasehir|umraniye|sisli)\b/], ['Ankara', /\b(ankara|cankaya|bilkent|golbasi)\b/], ['Izmir', /\b(izmir|urla|bornova)\b/], ['Kocaeli', /\b(kocaeli|gebze|izmit)\b/], ['Bursa', /\bbursa\b/], ['Antalya', /\bantalya\b/], ['Eskişehir', /\beskisehir\b/], ['Konya', /\bkonya\b/], ['Kayseri', /\bkayseri\b/], ['Gaziantep', /\bgaziantep\b/], ['Adana', /\badana\b/], ['Mersin', /\bmersin\b/], ['Sakarya', /\bsakarya\b/], ['Trabzon', /\btrabzon\b/], ['Samsun', /\bsamsun\b/], ['Denizli', /\bdenizli\b/], ['Sivas', /\bsivas\b/], ['Malatya', /\bmalatya\b/], ['Manisa', /\bmanisa\b/], ['Balıkesir', /\bbalikesir\b/], ['Muğla', /\bmugla\b/], ['Tekirdağ', /\btekirdag\b/], ['Diyarbakır', /\bdiyarbakir\b/], ['Erzurum', /\berzurum\b/], ['Elazığ', /\belazig\b/], ['Düzce', /\bduzce\b/], ['Çanakkale', /\bcanakkale\b/], ['Türkiye', /\b(turkiye|turkey)\b/]];
const HOME = new Set(CITIES.map(([n]) => n));
const ELSEWHERE = [['London', /\blondon\b/], ['New York', /\bnew york\b/], ['San Francisco', /\bsan francisco\b/], ['Berlin', /\bberlin\b/], ['Amsterdam', /\bamsterdam\b/], ['Dubai', /\bdubai\b/], ['Abu Dhabi', /\babu dhabi\b/], ['Riyadh', /\briyadh\b/], ['Baku', /\b(baku|baki)\b/], ['Sofia', /\bsofia\b/], ['Bucharest', /\bbucharest\b/], ['Paris', /\bparis\b/], ['Barcelona', /\bbarcelona\b/], ['Singapore', /\bsingapore\b/], ['South Africa', /\bsouth africa\b/], ['Indonesia', /\bindonesia\b/], ['United States', /\b(usa|united states|u\.s\.)(?!\w)/], ['United Kingdom', /\b(uk|united kingdom|england)\b/], ['Germany', /\b(germany|almanya|deutschland)\b/], ['Netherlands', /\b(netherlands|hollanda)\b/], ['Poland', /\bpoland\b/], ['Bulgaria', /\bbulgaria\b/], ['Romania', /\bromania\b/], ['Spain', /\bspain\b/], ['France', /\bfrance\b/], ['India', /\bindia\b/], ['Japan', /\bjapan\b/], ['Azerbaijan', /\b(azerbaijan|azerbaycan)\b/], ['Uzbekistan', /\b(uzbekistan|ozbekistan|tashkent|taskent)\b/]];
function placeOf(text) {
  const t = plain(text);
  const home = CITIES.filter(([n, re]) => re.test(t)).map(([n]) => n), away = ELSEWHERE.filter(([, re]) => re.test(t)).map(([n]) => n);
  const p = home.length > 1 ? home.filter((x) => x !== 'Türkiye') : home;
  const all = [...p, ...away];
  // A page that names five places around every job says nothing about this one.
  return all.length > 3 ? '' : all.join(', ');
}
const wayOf = (text) => { const t = plain(text); return /\b(hybrid|hibrit)\b/.test(t) ? 'hybrid' : /\b(remote|uzaktan|telecommute|home ?office)\b/.test(t) ? 'remote' : /\b(on-?site|ofisten|is yerinde|in office)\b/.test(t) ? 'on-site' : ''; };
const dayOf = (x) => { const at = Date.parse(x); return at > Date.parse('2015-01-01') && at < Date.now() + 86400000 ? new Date(at).toISOString().slice(0, 10) : ''; };
const sayNone = (html) => NONE.test(plain(inner(String(html).replace(/<(script|style|nav|header|footer|noscript)\b[\s\S]*?<\/\1>/gi, ' ')).join(' ')));

// The jobs a careers page names, each with what stands next to it.
function readJobs(html, url) {
  const here = new URL(url), found = new Map();
  const add = (title, near, more = {}) => {
    const t = String(title).replace(/\s+/g, ' ').trim(), said = `${t}\n${near || ''}`;
    if (!t || found.has(plain(t))) return;
    const job = { t, u: more.u || '', p: more.p || placeOf(said), w: more.w || wayOf(said), d: more.d || '' };
    for (const k of Object.keys(job)) if (!job[k]) delete job[k];
    found.set(plain(t), job);
  };
  // Its own page only when it is on this site or on the job board the site uses.
  const own = (href) => { try { const u = new URL(href, url); return /^https?:$/.test(u.protocol) && u.href !== here.href && (`.${u.hostname}`.endsWith(`.${here.hostname.replace(/^www\./, '')}`) || boardOf(u.href)) ? u.href.slice(0, 300) : ''; } catch (_) { return ''; } };
  for (const [, ld] of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(ld); } catch (_) { continue; }
    const walk = (x, deep = 0) => {
      if (!x || typeof x !== 'object' || deep > 6) return;
      if ([].concat(x['@type'] || []).includes('JobPosting') && typeof x.title === 'string' && !(Date.parse(x.validThrough) < Date.now())) {
        const at = [].concat(x.jobLocation || []).map((l) => (l && l.address) || '').map((a) => (typeof a === 'string' ? a : [a.addressLocality, a.addressRegion, a.addressCountry && a.addressCountry.name ? a.addressCountry.name : a.addressCountry === 'TR' ? 'Turkey' : a.addressCountry].filter((v) => typeof v === 'string').join(', '))).join('\n');
        add(cleanText(x.title).slice(0, 80), `${at}\n${x.jobLocationType === 'TELECOMMUTE' ? 'remote' : ''}`, { u: typeof x.url === 'string' ? own(x.url) : '', d: dayOf(x.datePosted) });
      }
      for (const v of Array.isArray(x) ? x : Object.values(x)) walk(v, deep + 1);
    };
    walk(data);
  }
  if (found.size) return [...found.values()];
  const body = html.replace(/<(script|style|nav|header|footer|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  const text = plain(inner(body).join(' '));
  if (NONE.test(text)) return [];
  const under = here.pathname.replace(/\/+$/, '');
  for (const { u, body: b } of links(body, url)) {
    const below = u.hostname === here.hostname && u.pathname.replace(/\/+$/, '').startsWith(`${under}/`) && under.length > 1;
    if (!below && !(u.hostname !== here.hostname && boardOf(u.href)) && !/\/(jobs?|careers?|positions?|kariyer|pozisyon|ilan|is-ilanlari)\/[^/]+/.test(plain(u.pathname))) continue;
    const lines = inner(b), t = lines.find(isTitle);
    if (t) add(t, lines.filter((x) => x !== t && x.length < 90).join('\n'), { u: own(u.href) });
  }
  if (!found.size && APPLY.test(text)) {
    const heads = [...body.matchAll(/<h([2-6])\b[^>]*>([\s\S]{0,400}?)<\/h\1>/gi)];
    heads.forEach((m, i) => {
      const t = inner(m[2]).join(' ');
      if (!isTitle(t)) return;
      // Up to the next heading: the short lines there are its place and its kind.
      const next = body.slice(m.index + m[0].length, Math.min(heads[i + 1] ? heads[i + 1].index : Infinity, m.index + m[0].length + 6000));
      add(t, inner(next).filter((x) => x.length < 60).slice(0, 8).join('\n'));
    });
  }
  return [...found.values()];
}
const openJobs = (html, url) => readJobs(html, url).map((x) => x.t);

module.exports = { ownPage, ownJobs, jobsPage, openJobs, readJobs, sayNone, boardOf, isTitle, placeOf, wayOf, plain, HOME };
