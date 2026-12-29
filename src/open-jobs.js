// Who is hiring, as their own website says it. The daily website check follows the
// link to a startup's careers page ("/careers", "/kariyer", "careers.acme.com") and reads
// which jobs are open there. A careers page alone proves nothing: most stay up with the
// line "no open positions right now". So only a named job counts, and it must be
//
//   - marked as a job for search engines (schema.org JobPosting), or
//   - a link below the careers page, or to a job board, whose text is a job title, or
//   - a heading that is a job title, on a page that also asks people to apply.
//
// Kept per site: how many (j), the page (ju), a few titles (jt), the day (ja), and the
// job board it uses (jb). No names, no e-mail addresses.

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
const NOT_A_JOB = /\?|!|\b(our|your|we|you|us|how|why|what|meet|read|learn|see|all|view|browse|become|find|blog|news|solutions?|platform|software for|for (developers|engineers|designers|managers|marketers)|bizim|nasil|neden|tum|hakkinda|cozum(ler|leri)?|yonetim (kurulu|sistemi)|dna|olarak|calismak)\b/;
const NONE = /(no (current |open )?(open )?(positions?|jobs?|roles?|vacanc(y|ies)|openings?)( are)?( currently| available| open| at the| right)|(currently|right now),? (we )?(have|there are) no|not (currently )?hiring|acik (bir )?pozisyon(umuz)? (bulunmamak|yok)|acik (is )?ilan(imiz)? (bulunmamak|yok)|keine offenen stellen)/;
const APPLY = /\b(apply|basvur|hemen basvur|bewerben|postuler|candidatar)/;

const isTitle = (text) => { const t = plain(text).trim(); return t.length >= 5 && t.length <= 80 && t.split(/\s+/).length <= 10 && ROLE.test(t) && !NOT_A_JOB.test(t) && !/[.:]$/.test(t); };
const inner = (html) => cleanText(String(html).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, '\n')).split(/\s*\n\s*/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
const links = (html, base) => [...html.matchAll(/<a\b([^>]*?\s)?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]{0,3000}?)<\/a>/gi)].flatMap(([, , href, body]) => {
  try { const u = new URL(href.replace(/&amp;/g, '&'), base); return /^https?:$/.test(u.protocol) ? [{ u, body }] : []; } catch (_) { return []; }
});

// What a startup's site said, as it is shown: its own jobs, not those a job site lists for others.
const JOB_SITE = /\b(job|jobs|career|careers|internships?|talents?|recruit\w*|hiring|freelanc\w*|kariyer|is ilan\w*)\b/;
const ownJobs = (titles, page, about) => (JOB_SITE.test(plain(about)) && /^\/(\w\w\/)?(jobs|is-?ilanlari)\b/.test(plain(new URL(page).pathname)) ? []
  : (titles || []).map((t) => t.replace(/^[\s:–-]+/, '').replace(/\s+arıyoruz$/i, '').trim()).filter((t) => t && !NOT_A_JOB.test(plain(t))));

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

// The jobs a careers page names.
function openJobs(html, url) {
  const found = new Map(), add = (t) => { const x = String(t).replace(/\s+/g, ' ').trim(); if (x) found.set(plain(x), x); };
  for (const [, ld] of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(ld); } catch (_) { continue; }
    const walk = (x, deep = 0) => {
      if (!x || typeof x !== 'object' || deep > 6) return;
      if ([].concat(x['@type'] || []).includes('JobPosting') && typeof x.title === 'string' && !(Date.parse(x.validThrough) < Date.now())) add(cleanText(x.title).slice(0, 80));
      for (const v of Array.isArray(x) ? x : Object.values(x)) walk(v, deep + 1);
    };
    walk(data);
  }
  if (found.size) return [...found.values()];
  const body = html.replace(/<(script|style|nav|header|footer|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  const text = plain(inner(body).join(' '));
  if (NONE.test(text)) return [];
  const here = new URL(url), under = here.pathname.replace(/\/+$/, '');
  for (const { u, body: b } of links(body, url)) {
    const below = u.hostname === here.hostname && u.pathname.replace(/\/+$/, '').startsWith(`${under}/`) && under.length > 1;
    if (!below && !(u.hostname !== here.hostname && boardOf(u.href)) && !/\/(jobs?|careers?|positions?|kariyer|pozisyon|ilan|is-ilanlari)\/[^/]+/.test(plain(u.pathname))) continue;
    const t = inner(b).find(isTitle);
    if (t) add(t);
  }
  if (!found.size && APPLY.test(text)) for (const [, , b] of body.matchAll(/<h([2-6])\b[^>]*>([\s\S]{0,400}?)<\/h\1>/gi)) { const t = inner(b).join(' '); if (isTitle(t)) add(t); }
  return [...found.values()];
}

module.exports = { ownPage, ownJobs, jobsPage, openJobs, boardOf, isTitle };
