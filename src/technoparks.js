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
// (Trabzon Teknokent, Sakarya, Trakya), or that forbid copying in their
// footer (Çorum, Zonguldak), are left out.

const { places: PLACES } = require('./data/park-places.json');
const { loadIndex, resolveCity } = require('./geo');
const { COUNTRY_CODES } = require('./data/countries');
const fs = require('fs');
const path = require('path');
const tls = require('tls');
const { fetchWithTimeout } = require('./http');
const { slugify } = require('./finalize');
const { decodeHtml } = require('./html');
const { toLines, readJson } = require('./funding');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const { applyWebsites } = require('./websites');
const { PARKS_ABROAD, abroad, shortEnglish } = require('./parks-abroad');
const { oneRoundEach } = require('./unique');
const { foundFirms, askAll } = require('./park-found');
const { patentsOf } = require('./patents');

const HEADERS = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'text/html,application/json;q=0.9,*/*;q=0.5' };
const DAYS = 2; // a list is read every second day; one that did not open, again the next day
const DETAILS = 600; // pages of single companies per run
// "&amp;amp;amp;": some parks write an ampersand that was encoded again with every save.
const clean = (s) => decodeHtml(String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(?:amp;)+/g, '&amp;')).replace(/\s+/g, ' ').trim();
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
const KNOWN = new Map([...WORKS, ...`Yapı Altyapı Bakım Basım Yapım Yıldız Işık Akım Ayrıntı Bakır Kalıp Altın Yakıt Yanı Katı Atık Isı Tıp Kayıt Yalın Aydınlı Çınar Pınar Sarıyer Ankara
Baskı İzleme Ajansı Arıtım Aydınlatma Acıbadem Fonksiyonel Ayakkabı Arşivleme Tanı Tanıma Varlıklar Tarımsal Sayısal Dayanıklı Kalkınma Hazır Uluslararası Akılcı Algı Altınay Altınok Aydın Boyacı Halıcı Kısayol Kıvırcık Kıymet Sarıtay
Sınırsız Sıfır Yıldırım Kapı Halı Sınır
Investment Analytics Studio Studios Design Engineering Rituals Entertainment Brain Imaging Pipeline Services Trading Hybrid Capital Consulting Prediction Thing Direct Solution Solutions Innovation Genomics Coatings Certify Media Dynamics
Interactive Mind Robotics Division Informatics Section Advice United Insight Magic Terminal Intelligence Wizard Bioscience Digital Fire High Life Time Vision Wide Quick Prime Main Massive Mountain International Audio Binary Bigger Begin
Circle Curiosity Meridian Icon Positive Fruit Inovation Aviation Logistics Marketing Creative Medical Scientific Siemens Ericsson Fujifilm Telesis Technologies Aesthetics Nutrition Mobility Origintec Emobino Avitek Avionic Inside Cosulting Saintadviser Wise Aşı Yapısoft To Of For And The In Kök Ses`.split(/\s+/).map((w) => [bare(w), w])]);
// Brands the parks write in capitals with an I that could be both, read one by one.
for (const w of `Actifit Activate Addmiral Adim Advantion Agriancyra Aiatus Aifa Aira Alıcıbul Altai Altify Amani Amazoi Andasis Apifort Appsilon Atomicoat Aviason Avion Ayyazılım Biotafarma Blitz Brainmod Calico Clonify Cobuild Codit Comnify
Corporation Databil Daylogic Ddosify Dikarte Doria Bioenformatik Ecomcio Essi Fabricate Finsys Genisys Hima Ibase Iccore Icron Ifasturk Ilgares Ilyome Imaginary Worlds Inappto Inarten Incodi Infoart Innobiota Innolab Innology Innovaktif Innovance
Insparrot Instruments Intralume Intranet Iology Ipos Kidding Box Kion Kıvampro Labs Lidya Lignium Lupinnova Malları Markanız Micronut Mikrozen Omni Optiyou Pointo Poultronics Radiant Cat Rhinovate Rhodin RoT Scoutium Securitas Sezai Simurgh Siro
SmartICT Smartbid Soilbiom Solarian SonicPDT Spatium Syllion Taiga Tectonics Tekstai Trigon Unigate Verdalink Viarog Vidinsight Virtuson Visight Vivo Zylicon Action Pulsetronics Vakfı Yapımcılık Parkı Tarla.io JeoIT`.split(/\s+/)) if (!KNOWN.has(bare(w))) KNOWN.set(bare(w), w);
// "COILTECH", "DEEPWISE": an English or made-up name, so its I is an i. It shows by
// letters Turkish does not have, or by an E beside the I, where a Turkish ı never
// stands. Any other is left as it is written: ALTAI, IOLOGY.
function latin(w) {
  if (!/^[A-Z]{5,}$/.test(w)) return w;
  const foreign = /[QWX]|CK|TH|PH|SH|CH|OO|EE|TT|SOFT|TECH/.test(w);
  const vowels = w.replace(/[^AEIOU]/g, '');
  const sure = [...vowels].every((v, i) => v !== 'I' || /[EI]/.test(vowels[i - 1] || '') || /[EI]/.test(vowels[i + 1] || '')) && /E/.test(vowels);
  return foreign || sure ? w[0] + w.slice(1).toLowerCase() : w;
}
const shout = (s) => s === s.toLocaleUpperCase('tr-TR') && /\p{L}{4}/u.test(s);
// "Dallmeıer", "Rıstech": the same the other way round, an ı typed into a foreign name.
const dotted = (w) => (/ı/.test(w) && !/[çğşöüİ]/i.test(w) && w !== low(w) ? (KNOWN.has(bare(w)) ? KNOWN.get(bare(w)) : latin(w.replace(/ı/g, 'i').toUpperCase()) !== w.replace(/ı/g, 'i').toUpperCase() ? w.replace(/ı/g, 'i') : w) : w);
function readable(name) {
  const shouts = shout(name);
  return name.split(' ').map(dotted).map((w, i) => {
    if (w !== w.toLocaleUpperCase('tr-TR')) return i && /^ve$/i.test(w) ? 've' : w;
    if (/^ve$/i.test(w) && i) return 've';
    if (KNOWN.has(bare(w)) && !/[./]/.test(w)) return KNOWN.get(bare(w));
    if (!shouts || /[\d.&]/.test(w) || w.length < 4) return w;
    if (/I/.test(w) && !/[İŞĞÇÖÜ]/.test(w)) return latin(w);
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
// Words that say nothing alone, even where they are the whole web address.
const PLAIN = new Set('game kod true feel hesap performans sistematik parola grup modulo analitik proven monitor tiramisu parenting botas forte porto'.split(' '));
// "Türkiye Zeka Vakfı İktisadi İşletmesi": a foundation, not a firm called Türkiye Zeka.
const BODY = /^(vakfi|dernegi|birligi|kooperatifi|sermaye)$/;
function shortName(legal, website = '') {
  const full = withoutForm(legal).replace(/\. ?(net|com)\b/gi, (m, w) => `.${w.toLowerCase()}`); // "Türkticaret. Net"
  const body = full.split(' ').findIndex((w, i, l) => i > 1 && (BODY.test(bare(w)) || (/^ofisi$/.test(bare(w)) && /^transfer$/.test(bare(l[i - 1])))));
  if (body > 0) return readable(full.split(' ').slice(0, body + 1).join(' '));
  const words = full.split(' ');
  const does = (w) => WORKS.has(bare(w)) || /^\p{L}{2,6}\.$/u.test(w) || isForm(w);
  const site = /\.edu\./.test(domainOf(website)) ? '' : bare(domainOf(website).split('.')[0]); // a university's page is not the firm's name
  if (site.length >= 3) for (let n = 1; n <= Math.min(5, words.length); n++) if (bare(words.slice(0, n).join('')) === site && !(n === 1 && (does(words[0]) || PLAIN.has(site)))) return readable(words.slice(0, n).join(' '));
  let n = words.findIndex((w, i) => i && does(w));
  if (n < 0 || n > 4) return readable(words.length > 5 ? words.slice(0, 4).join(' ') : full);
  if (does(words[0]) && words.length <= 4) n = words.length;
  else if (WORKS.has(bare(words[n]))) n += words[n + 1] && PAIR.has(bare(words[n + 1])) ? 2 : 1;
  while (n > 1 && isForm(words[n - 1])) n--;
  return readable(words.slice(0, n).join(' ').replace(/[\s,.&/-]+$/, ''));
}

// Sole traders are listed under their own name. A line that is only a person is left
// out, and a person's name in front of or behind a company's is taken off.
const FIRST_NAMES = new Set(`asaf ergin abdullah abdulsamet adem ahmet akin alev ali alper arda arif asli atakan ayhan ayse aysegul aytac baris batuhan berk berkay betul cuneyt davut erokan faik ganime hamide handan merdan sahap seyfettin beyza bilal bora bugra bulent burak burcu
busra cagatay cagri can caner cem cemal cengiz cihan deniz derya dilek dogan duygu ebru eda elif emin emine emrah emre ender engin enes ercan erdal erdem eren ergin erhan erkan erol ersin ertugrul esra
evren eyup fatih fatma ferhat feyza fikret furkan gizem gokce gokhan gul gulsah gurkan guven hakan hakki halil halit haluk hamza hande harun hasan hatice huseyin ibrahim ihsan ilhan ilker irem irfan ismail kaan kadir
kamil kazim kemal kerem koray kubra kursat levent lutfiye mahmut mehmet melih melike melis meltem mert merve mesut metin moise mose muhammed muhammet muharrem muhittin murat murtaza musa mustafa mutlu necati
nihat nilay nur nuri oguz oguzhan okan omer onur orhan osman ozan ozge ozgur ozlem ramazan recep saffet salih samet sedat seda selcuk selediye selim selin sema semih sena serdar serhat serkan sevgi sevil sibel sinan suat
suleyman sukru sumeyra sumeyye tamer taner tarik tayfun tolga tugay tugba tugce tuncay turgay turgut ubeyd ufuk ugur umit umut utku veysel volkan ozkan soner tulay kenan yakup yasemin yasin yavuz yigit yilmaz yunus yusuf zafer zehra zeki zeynep
hayri sadi bengisu cahit ensar suheda memis nurullah rabia safa serhatcan bilgehan cenk selahattin tahir talih adnan nagihan aytug rojhat arzuhan abdulkerim abdulkadir cemil eyyup ersen melek sertac havva aslihan hilal mevlut nurettin bahaeddin fethi atilla bunyamin hidayet tuncer fahri kerim aykan bagdagul necip cihangir gulsum hulya nazli nesrin pinar oya sevda neslihan nermin mucahit musab oktay okay ridvan rifat semra serap sevim songul tevfik ulas vedat vahap yahya yaren zuhal
alaaddin berfin beytullah cansel gulseren isa sadik talha zeynel filiz canan firket hamdi nalan bayram berat ocal serafettin esranur hayrullah maria muzaffer nesimi refik rustem semi sonuc yuce hamit yalcin simge pelin ersoy ekrem berrin ayla burakhan meryem mete cagdas berkut emir`.split(/\s+/));
const NO_FIRM = /^t\.?c\.? |eczanesi$|^kamu |^(bekir|haci|celal|erzurum|abdi kurt|ela cicak|sefer|logo|mucit|onur|muzaffer|firat uzun|(\p{L}+ ){0,3}serbest muhasebeci mali musavir|danismanlik sanayi veticaret.*|sonuc erbas .*)$/u; // a ministry's office, the campus pharmacy
const OWNERS = /kolekti?f|kollekti?f|adi ortakli|ve ortag/;
function withoutPeople(legal) {
  let text = clean(legal).replace(/^[\s/–-]+/, '').replace(/^prof\. ?dr\. ?/i, '');
  // "İnelso - Mehmet Sevimler", "3 MASH A.Ş. / Mesut Kaya"
  const tail = text.match(/^(.{3,}?)\s*[-–/]\s*(\p{L}+(?:\s+\p{L}+){1,2})$/u);
  if (tail && FIRST_NAMES.has(bare(tail[2].split(' ')[0])) && !tail[2].split(' ').some((w) => WORKS.has(bare(w)) || isForm(w))) text = tail[1];
  if (NO_FIRM.test(plain(text))) return '';
  const dash = text.match(/^((?:\p{L}+\.?\s+){1,3}\p{L}+)\s*[-–/]\s*(\p{L}{3}.*)$/u);
  const isName = (w) => FIRST_NAMES.has(bare(w));
  if (dash && (isName(dash[1].split(' ')[0]) || /^firat /.test(plain(dash[1]))) && !dash[1].split(' ').some((w) => WORKS.has(bare(w)))) return dash[2];
  let words = text.split(' ');
  const owner = isName(words[0]);
  if (words.length <= 4 && isName(words[0]) && !words.some((w, i) => i && (WORKS.has(bare(w)) || isForm(w) || (bare(w) !== 'celik' && /cili|lik/.test(bare(w).slice(-6)))))) return words.length > 1 ? '' : text;
  while (words.length > 3 && !words.slice(2).every((w) => WORKS.has(bare(w)) || isForm(w)) && isName(words[0]) && !WORKS.has(bare(words[1])) && !isForm(words[1])) words = words.slice(isName(words[1]) && words.length > 4 && !WORKS.has(bare(words[3])) ? 3 : 2); // two first names, unless only "Engineering Ltd." would be left
  // "Tora Yazılım", out of all the partners' names around it.
  if (OWNERS.test(plain(text))) {
    const at = words.findIndex((w, i) => i && WORKS.has(bare(w)));
    if (at < 0 || /^ortak/.test(bare(words[at - 1]))) return '';
    let end = at + 1;
    while (end < words.length && (WORKS.has(bare(words[end])) || bare(words[end]) === 've')) end++;
    return words.slice(owner ? at - 1 : 0, end).join(' ').replace(/\s+ve$/i, '');
  }
  // A person who trades under their own name: "Can Yılmaz Yazılım", without any legal form.
  if (words.length >= 3 && isName(words[0]) && !words.some(isForm) && !WORKS.has(bare(words[1])) && WORKS.has(bare(words[2]))) return '';
  if (words.length === 3 && isName(words[1]) && !words.some((w) => WORKS.has(bare(w)) || isForm(w))) return NO_FIRM.test(plain(words[0])) || /^(haci|celal)$/.test(bare(words[0])) ? '' : words[0];
  return words.join(' ');
}

// Not taken over: "Industrial Design", as Teknopark İstanbul calls firms like Accenture.
const SECTORS = [
  ['Cyber Security', /siber|cyber/], ['Education', /eğitim|education/],
  ['Health & Biotech', /sağlık|medikal|tıbbi|biyo|ilaç|farma|health/], ['Defence', /savunma|defen[cs]e/], ['Aerospace', /havacılık|uzay|aviation|space/],
  ['Fintech & Insurance', /finans|bankacılık|sigorta|ödeme|fintech/], ['Food & Agriculture', /tarım|gıda|hayvancılık/], ['Energy & Climate', /enerji|energy/],
  ['Games & Media', /oyun|medya|games?$|animasyon/], ['Telecom & Hardware', /telekom|donanım|elektr|electronic|haberleşme/], ['Machines & Engineering', /makin[ea]|mühendisli|machinery|inşaat|otomotiv|robotik|otomasyon|mekatronik/],
  ['Materials & Chemistry', /malzeme|kimya|materials|chemistry|geri dönüşüm/], ['Marine', /marine|deniz/], ['Transport & Logistics', /ulaştırma|ulaşım|lojistik/],
  ['Retail', /perakende/], ['Research', /araştırma/], ['Software', /yazılım|software|bilgisayar|bilişim|bilgi |veri|yapay/],
];
const sectorOf = (text) => (SECTORS.find(([, word]) => word.test(`${low(text || '')} ${String(text || '').toLowerCase()}`)) || [''])[0];
// Where the park gives none: the first line of business in the registered name.
// "Training and consulting" at the end of a name is what every firm writes.
const WORDS = [
  ['Games & Media', /^games? $|^oyun|prodüksiyon/], ['Machines & Engineering', /^robot|metalürji|^engineering|^mechatronic|^electromechanic/], ['Health & Biotech', /^dental|^diş|^medi(c|kal)|^nükleer tıp|^biolab|^nutri|^biotech/],
  ['Education', /^akademi|^kolej|^üniversite/], ['Telecom & Hardware', /^mikrodalga|^rf $|^trafo|^lazer/], ['Aerospace', /^aviyonik/], ['Materials & Chemistry', /^kompozit|^kozmetik|^plastik|^çimento|^nano|^holografi|^chemical|^magnetic/],
  ['Energy & Climate', /^environmental/], ['Transport & Logistics', /^raylı|^mobilite|^ulasim/], ['Consulting & Agencies', /^pazarlama|^reklam/], ['Software', /^soft $|^bulut|^programlama|^görüntü|^ağ $|^informati(cs|on) |^ai $/],
];
function sectorFromName(legal) {
  const words = withoutForm(legal).split(' ').slice(1);
  const at = (i) => low(words[i] || '');
  const hits = words.map((w, i) => {
    if (/^(eğitim|egitim)$/.test(at(i)) && [i - 1, i + 1, i + 2].some((k) => /^(danışman|mühendis|ithalat)/.test(at(k)))) return null;
    const text = low(`${w} `);
    return SECTORS.find(([name, re]) => name !== 'Research' && re.test(text)) || WORDS.find(([name, re]) => re.test(text) && (i < 2 || name !== 'Consulting & Agencies'));
  }).filter(Boolean).map(([name]) => name);
  return new Set(hits).size < 4 ? hits[0] || '' : ''; // "software, medical, food, construction" says nothing
}

// "Epati Siber Güvenlik", which its park files under "Software" like most of them:
// one clear field right behind the name says more. Engineering, automation and
// electronics are left out, software firms carry them as well.
const CLEAR = /siber|cyber|savunma|havacılık|uzay|enerji|finansal|tarım|gıda|oyun|games?$|animasyon|sağlık|medikal|biyo|^robot|mekatronik|telekom|haberleşme|mikrodalga|lojistik|eğitim|^akademi|reklam/;
function clearField(legal) {
  const words = withoutForm(legal).split(/[\s,]+/).slice(1).map((w) => low(w));
  const at = words.findIndex((w) => CLEAR.test(w));
  // "Meditek Yazılım Eğitim" is software first.
  if (at < 0 || at > 2 || words.slice(0, at).some((w) => SECTORS.at(-1)[1].test(`${w} `))) return '';
  const field = (w, i) => (/^eğitim/.test(w) && words.slice(i + 1, i + 3).some((x) => /^danışman/.test(x)) ? '' : (SECTORS.concat(WORDS).find(([name, re]) => !['Software', 'Research'].includes(name) && (i < 2 || name !== 'Consulting & Agencies') && re.test(`${w} `)) || [''])[0]);
  const fields = new Set(words.map(field).filter(Boolean));
  return fields.size === 1 ? [...fields][0] : ''; // "energy, construction, food" says nothing
}

// Only a site of its own says something about the company.
function siteOf(value) {
  const text = clean(value).replace(/^https?:\/\/\/?(?=https?:?\/\/)/i, '');
  if (!text || /\s|@/.test(text)) return '';
  let u;
  try { u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch (_) { return ''; }
  const host = u.hostname.replace(/^www\./, '').toLowerCase();
  if (!/^https?:$/.test(u.protocol) || u.username || !/\.[a-z]{2,}$/.test(host) || SHARED_HOSTS.has(host) || /(^|\.)(linkedin|facebook|instagram|twitter|youtube)\.com$/.test(host) || /teknopark|teknokent|bilisimvadisi|cyberpark|technoscope/.test(host)) return '';
  return `${u.protocol}//${u.hostname}${u.pathname === '/' ? '' : u.pathname}`;
}

// ── The lists ─────────────────────────────────────────────────────────────────
const all = (re, html) => [...String(html).matchAll(re)];
// "Transport, Electronics, Software": a list of fields. One that ticks many says nothing.
const firstField = (text) => { const l = clean(text).split(/,\s*/).filter(Boolean); return l.length < 4 ? l.find((x) => !/^(Yazılım|Bilgisayar)/.test(x)) || l[0] : ''; };
const MANISA = { 'Electrical and Electrical Systems': 'elektrik', 'Optical Technologies': 'elektronik', 'Engineering Services and R&D': '' };
// What a Next.js page hands to the browser, put back together from its pieces.
const flight = (html) => String(html).replace(/"\]\)<\/script><script>self\.__next_f\.push\(\[1,"/g, '').replace(/\\"/g, '"');
// Zaim Teknopark prints its firms in a catalogue (assets/docs/zaim-dijital-katalog.pdf), read by hand on 24 Dec 2026.
// Parks that show pictures only, "Name|site;Name;...", read by eye.
const BY_HAND = require('./data/parks-by-hand.json');
const byHand = (list) => list.split(';').map((x) => ({ legal: x.split('|')[0], site: x.split('|')[1] }));
const ZAIM = `Madis|madis.tr;Akline|aklinetr.com.tr;Abdi İbrahim Teknoloji A.Ş.|abdibt.com.tr;E Technologies|etechnologies.com.tr;Becode Studio|becodestudio.com;YSF Bilişim|ysfbilisim.com.tr;Booster Wizard|boosterwizard.com;Co-Influencer|co-influencer.com;Devartist Yazılım|devartist.net;Digiguardians|digiguardians.com;Digieye;Ekofin|ekofin.net;Afinitem|afinitem.com;eHesapp|ehesapp.com;KFT Bilişim;IQ HR|iqhr.com.tr;Dicle Elektrik Dağıtım A.Ş.|dedas.com.tr;Iontegra|iontegra.com;Mebula|appik.io;Idecon Danışmanlık|idecon.com.tr;Mavera Bilişim|maverabilisim.com;İstanbulMarka A.Ş.|istanbulmarka.net;Merhaba|merhaba.com.tr;PCS Yazılım|pcssoft.org;NesaSmart|nesasmart.com;On4net|on4net.com;Piller|piller.com.tr;Opticovision Mühendislik A.Ş.|opticovision.com;Satürn;SeezSoft|seezsoft.com;Lumox|lumox.net;Turbotrans|turboaivision.com;Reflektif|reflektif.net;Dinamik Teknoloji|dinamikteknoloji.com;STK Pro|stkpro.com.tr;Truxan|truxan.com;TCM|tcm.com.tr;Smart Info|smartinfo.com.tr;Mirasell|mirasell.com.tr;SYG Stratejik Yenilikçi Girişimler|sygmedical.com;Software House|softwarehouse.tr;Surpay Teknoloji|surpay.com.tr;Vizitel Yazılım|vizitel.com.tr;Teusan|teusan.com.tr;Robomotion|robomotion.io`.split(';').map((x) => ({ legal: x.split('|')[0], site: x.split('|')[1] }));
const parse = {
  marmaraUni: (html) => all(/<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>/g, html).map((m) => ({ short: clean(m[1]), legal: clean(m[2]) || clean(m[1]) })),
  // The phone and e-mail in the card are not read.
  teknopol: (html) => String(html).split(/<h2 class="g5shop__loop-product-title">/).slice(1).map((card) => ({ legal: clean((card.match(/^\s*<a[^>]*>([\s\S]*?)<\/a>/) || [])[1]), sector: (card.match(/Kategori:<\/strong>([^<]*)/) || [])[1], site: (card.match(/Web Sitesi:<\/strong>\s*<a href="([^"]+)"/) || [])[1], incubator: /Firma Türü:<\/strong>\s*Kuluçka/.test(card) || undefined })),
  asbu: (html) => all(/<a\s+href="\/[^"]*-firmasi-\d+">\s*<img[^>]*?alt="([^"]*)"/g, html).map((m) => ({ legal: clean(m[1]) })).filter((c) => !/^(Cafe|Destek|Ayla )/i.test(c.legal)),
  cankiri: (json) => JSON.parse(json).data.map((c) => ({ legal: c.name, sector: c.sector, incubator: c.category === 'kulucka' || undefined })),
  agropark: (html) => all(/<tr>\s*<td[^>]*>(?:(?!<\/td>)[\s\S])*<\/td>\s*<td[^>]*>((?:(?!<\/td>)[\s\S])*)<\/td>\s*<\/tr>/g, html).map((m) => ({ legal: clean(m[1].replace(/<[^>]*>/g, '')), site: (m[1].match(/href="([^"]+)"/) || [])[1] })).filter((c) => c.legal && c.legal !== 'FİRMALAR'),
  // One heading a company, its text, then a button to its own page.
  silivri: (html) => String(html).split(/<h6 class="elementor-heading-title[^"]*">/).slice(1).filter((card) => /Detaylı Bilgi/.test(card)).map((card) => ({ legal: clean(card.split('</h6>')[0]).split(' /')[0] })),
  osmaniye: (html) => String(html).split(/<h[56] class="card-title[^"]*">/).slice(1).map((card) => ({ legal: clean(card.split(/<\/h[56]>/)[0]), site: (card.match(/<a href="(https?:[^"]+)"/) || [])[1] })),
  // The search words of a card hold the short name, the registered one, and a text that is not taken.
  itu1773: (html) => String(html).split('<article class="fk2-kart').slice(1).map((card) => {
    const short = clean((card.match(/<h2 class="fk2-ad">([^<]*)/) || [])[1]);
    const words = clean((card.match(/data-ara="([^"]*)"/) || [])[1]);
    const [, legal] = (words.startsWith(short) ? words.slice(short.length) : words).match(/^\s*(.{2,140}?\s(?:A\.?\s?Ş\.?|Ltd\.?\s?Şti\.?|Anonim Şirketi|Limited Şirketi)(?=\s|$))/i) || [];
    return { legal: (legal || short).replace(/\s*\([^()]*\)$/, ''), sector: (card.match(/fk2-alani">([^<]*)/) || [])[1], site: (card.match(/<a class="fk2-dgm" href="([^"]*)"/) || [])[1] };
  }),
  // "Bilkent Üniversitesi (NANOTAM)": the university itself. Its firm stands there too.
  bilkent: (html) => all(/<a(?: href="([^"]*)")? target="_blank">\s*<div class="e-bulletin-image-box[\s\S]*?<h3 class="title"[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/g, html).map((m) => ({ legal: clean(m[2]), site: m[1], sector: m[3] })).filter((c) => !/^Bİ?LKENT ÜNİVERSİTESİ/i.test(c.legal)),
  mersin: (html) => all(/<h4 class="blog__title[^"]*"><a href="(https:\/\/www\.technoscope\.com\.tr\/[^"]+)"[^>]*>([^<]*)<\/a>/g, html).map((m) => ({ page: m[1], legal: m[2] })),
  // The text links to customers and partners too: only one address, and only with the name of the firm in it.
  mersinPage: (html) => {
    const body = (String(html).split('<!-- /.page-title -->')[1] || '').split('id="footer"')[0];
    const sites = [...new Set(all(/href="(https?:\/\/[^"]+)"/g, body).map((m) => siteOf(m[1])).filter(Boolean).map((u) => domainOf(u)))];
    const name = bare(clean((String(html).match(/<title>([^<|]*)/) || [])[1] || ''));
    return { site: sites.length === 1 && name.startsWith(bare(sites[0].split('.')[0]).slice(0, 4)) ? `https://${sites[0]}` : undefined };
  },
  odtu: (json) => JSON.parse(json).map((c) => ({ legal: c.name, site: c.url })),
  ytu: (html) => all(/<a href="([^"]*)"[^>]*>\s*<div class="service-block_six-inner">[\s\S]*?service-block_six-text">([\s\S]*?)<\/div>/g, html).map((m) => ({ legal: m[2], site: m[1] })),
  bilisim: (html) => all(/<div class="ndr-grid-item"[^>]*>\s*(?:<a class="firma_link" href="([^"]*)"[^>]*>)?[\s\S]*?<h3>([\s\S]*?)<\/h3>/g, html).map((m) => ({ legal: m[2], site: m[1] })),
  startupHouse: (html) => all(/<h4>([^<]+)<\/h4>[\s\S]*?Girişimin Kategorisi\s*<\/p>\s*<p>([^<]*)<\/p>/g, html).map((m) => ({ legal: clean(m[1]).replace(/(?<!\p{L})Aı(?!\p{L})/gu, 'AI').replace(/\sıt$/, ' IT'), sector: m[2], incubator: true })),
  istanbul: (html) => all(/<div class="item hideme( kulucka)? [^"]*">[\s\S]*?<span>([\s\S]*?)<\/span>\s*<i>([\s\S]*?)<\/i>/g, html).map((m) => ({ legal: m[2], sector: m[3], incubator: Boolean(m[1]) })),
  izmir: (html) => all(/<div class="tp-company-card"([^>]*)>/g, html).map((m) => {
    const at = (k) => (m[1].match(new RegExp(`data-company-${k}="([^"]*)"`)) || [])[1];
    return { legal: at('name'), sector: at('sector'), site: at('web') };
  }),
  erciyes: (html) => all(/<td class="column-1">([\s\S]*?)<\/td>\s*<td class="column-2">([\s\S]*?)<\/td>/g, html).map((m) => ({ legal: m[1], sector: m[2] })),
  gosb: (html) => all(/<a\s+href="(\/firmalar\/[^"]+)"\s+class="company-list__card( company-list__card--girisim-ofisi)?\s*"[\s\S]*?<h2>([\s\S]*?)<\/h2>/g, html).map((m) => ({ legal: m[3], page: m[1], incubator: Boolean(m[2]) })),
  gosbPage: (html) => ({ site: (html.match(/company-contact-bar__item--website"\s+href="([^"]*)"/) || [])[1] }),
  // The second list of İTÜ ARI, on its main site: three times as long as the first one.
  ariAll: (html) => all(/class="card company-card" data-row-id="(\d+)"[^>]*title="([^"]*)"[\s\S]*?(?:company-card__sector" title="([^"]*)"|(?=class="card company-card"|$))/g, html).map((m) => ({ page: `https://www.ariteknokent.com.tr/tr/getCompanyInformations?rowID=${m[1]}`, legal: m[2], sector: firstField(m[3]) })),
  biruni: (html) => all(/<a href="(\/Firm\/Details\/\d+)"[^>]*>[\s\S]*?<h3 class="card-title">([\s\S]*?)<\/h3>/g, html).map((m) => ({ page: `https://biruniteknopark.com/tr${m[1]}`, legal: m[2] })),
  // The address stands alone on the last line of the text.
  biruniPage: (html) => ({ site: (decodeHtml(String(html).replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, '\n')).match(/^\s*((?:https?:\/\/|www\.)[^\s]+)\s*$/m) || [])[1] }),
  manisa: (html) => String(html).split('<article ').slice(1).map((card) => ({
    legal: (card.match(/<div title="([^"]*)"/) || [])[1],
    sector: MANISA[(card.match(/<div title="[^"]*"[\s\S]*?<div title="([^"]*)"/) || [])[1]] ?? (card.match(/<div title="[^"]*"[\s\S]*?<div title="([^"]*)"/) || [])[1],
    site: (card.match(/<a href="(https?:\/\/[^"]+)"/) || [])[1],
  })).filter((c) => c.legal),
  malatya: (html) => all(/<div class="blog-one__date">\s*<p>([\s\S]*?)<\/p>[\s\S]*?<h3 class="blog-one__title[^"]*"><a href="(\/firmalar\/[^"]+)">([\s\S]*?)<\/a>/g, html).map((m) => ({ page: `https://malatyateknokent.com.tr${m[2]}`, legal: m[3], sector: /Diğer/.test(clean(m[1])) ? '' : clean(m[1]).split('/').at(-1) })),
  malatyaPage: (html) => ({ site: (clean(html).match(/Web Sitesi:\s*((?:https?:\/\/|www\.)\S+|\S+\.(?:com|net|org|tr|io|ai))\s+Email/) || [])[1] }),
  zafer: (html) => String(html).split('fg-item-title">').slice(1).map((card) => ({
    short: card.split('</h3>')[0], legal: (card.match(/fg-item-content">\s*<p>([\s\S]*?)<\/p>/) || [])[1] || card.split('</h3>')[0],
    site: (card.match(/href="([^"]+)"\s+aria-label="eael-item-maybe-link"/) || [])[1],
  })),
  mugla: (html) => all(/<a href="(\/firmalar\/\d+)"[^>]*>(?:(?!<\/a>)[\s\S])*?<h5[^>]*>([\s\S]*?)<\/h5>/g, html).map((m) => ({ page: `https://www.muglateknopark.com.tr${m[1]}`, legal: m[2] })),
  muglaPage: (html) => ({ site: (html.match(/>Website<\/h5>\s*<h6[^>]*><a[^>]*href="([^"]+)"/) || [])[1] }),
  // An e-mail address and a phone number stand in the same card: only an address of a site is read.
  bolu: (html) => String(html).split('firmaCardSektor"').slice(1).map((card) => ({
    sector: (card.match(/>([\s\S]*?)<\/span>/) || [])[1], legal: (card.match(/<h4[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/) || [])[1],
    site: (card.split('</ul>')[0].match(/>\s*((?:https?:\/\/|www\.)[^\s<@]+)\s*</) || [])[1],
  })).filter((c) => c.legal),
  kirikkale: (html) => String(html).split(/<h5[^>]*>/).slice(1).map((card) => ({ legal: card.split('</h5>')[0], site: (card.match(/Website:?[\s\S]{0,60}?<a[^>]*href="(https?:\/\/[^"]+)"/) || [])[1] })).filter((c) => !/Teknopark/.test(c.legal)),
  aso: (html) => all(/<(?:a|div) class="af-card[^"]*"(?: href="([^"]*)")?[^>]*>[\s\S]*?<span class="af-name">([\s\S]*?)<\/span>/g, html).map((m) => ({ legal: m[2], site: m[1] })),
  medeniyet: (html) => String(html).split('premium-modal-box-modal-title">').slice(1).map((box) => {
    const table = box.match(/Firma adı:<\/strong><\/td>\s*<td>([\s\S]*?)<\/td>/);
    return { legal: clean(table ? table[1] : box.split('</h3>')[0]), sector: (box.match(/Sektör:<\/strong><\/td>\s*<td>([\s\S]*?)<\/td>/) || [])[1] };
  }),
  yalova: (html) => all(/class="firm-category"[^>]*title="([^"]*)"[\s\S]*?<a href="([^"]*)"\s+class="firm-name">([\s\S]*?)<\/a>/g, html).map((m) => ({ page: m[2], legal: m[3], sector: m[1] })),
  yalovaPage: (html) => ({ site: all(/href="(https?:\/\/[^"]+)"/g, html).map((m) => m[1]).find((u) => siteOf(u) && !/jsdelivr|google|yalova|linkedin|cloudflare/.test(u) && !/\.(css|js)(\?|$)/.test(u)) }),
  // The name of a contact person stands under it: left where it is.
  tekirdag: (html) => String(html).split(/<h5[^>]*class="vc_custom_heading"[^>]*>/).slice(1).map((card) => ({ legal: clean(card.split('</h5>')[0]).replace(/^Firma Adı\s*:\s*/i, ''), sector: (card.match(/Sektör\s*:\s*<\/strong>([^<]*)/) || [])[1] })),
  van: (html) => all(/href="(\/firmalarimiz\/\d+\/[^"]+)"[\s\S]*?<p class="[^"]*">([\s\S]*?)<\/p>/g, html).map((m) => ({ page: `https://www.vanteknokent.com${m[1]}`, legal: m[2] })),
  tokat: (html) => String(html).split('elementor-icon-box-title">').slice(1).map((card) => ({ legal: card.split('</h3>')[0], site: (card.match(/<a class="wpr-button[^"]*"[^>]*href="([^"]+)"/) || [])[1] })),
  nigde: (html) => ((String(html).match(/FİRMA ADI[\s\S]*?<\/table>/) || [''])[0].split('</tr>').slice(1).join('')).split(/<br\s*\/?>\s*<br\s*\/?>|<\/t[dr]>/).map(clean).filter(Boolean).reduce((out, line) => { if (out.length && line.split(' ').every((w) => WORKS.has(bare(w)) || isForm(w) || /^(ve|veticaret)$/i.test(w))) out[out.length - 1] += ` ${line}`; else out.push(line); return out; }, []).map((legal) => ({ legal })),
  // Both pages carry their whole list as data for the reader's browser. In Kütahya's stand
  // phone numbers and e-mail addresses too: they are not read.
  dijital: (html) => flight(html).split('{"name":"').slice(1).map((x) => x.match(/^([^"]+)","logoUrl":(?:null|"[^"]*"),"sectors":\[([^\]]*)\][\s\S]*?"website":(?:null|"([^"]*)")/)).filter(Boolean).map((m) => ({ legal: m[1], sector: firstField(m[2].replace(/"/g, '')), site: m[3] === '$undefined' ? '' : m[3] })),
  kutahya: (html) => flight(html).split(/\{"_id":"[0-9a-f]{24}","name":"/).slice(1).map((x) => ({ legal: x.split('"')[0], site: (x.match(/"website":"([^"]*)"/) || [])[1], sector: (x.match(/"tr":"([^"]{2,40})"[^}]*\},"foundedYear"/) || [])[1], founded: Number((x.match(/"foundedYear":((?:19|20)\d\d)/) || [])[1]) || null })),
  ege: (html) => all(/<a href="(\/tr\/(?:kulucka-)?firmalar[ıi]?\/[^"]+)">([\s\S]*?)<\/a>/g, html).map((m) => ({ page: `https://egeteknopark.com.tr${m[1]}`, legal: m[2] })),
  karabuk: (html) => all(/<h3 class="company-card__title">\s*<a href="(\/[^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<span class="company-card__category">([\s\S]*?)<\/span>/g, html).map((m) => ({ page: `https://karabukteknokent.com.tr${m[1]}`, legal: m[2], sector: m[3] })),
  karabukPage: (html) => ({ site: (String(html).match(/<th>Web Adresi<\/th>\s*<td><a href="([^"]+)"/) || [])[1] }),
  sivas: (html) => all(/<a href="([^"]*)" class="firma-page-card-link">[\s\S]*?<div class="firma-page-title">([\s\S]*?)<\/div>/g, html).map((m) => ({ page: `https://www.cumhuriyetteknokent.com/${m[1].replace(/^\//, '')}`, legal: m[2] })),
  sivasPage: (html) => ({ site: (html.match(/firma-site-panel[\s\S]{0,200}?<a href="(https?:[^"]+)"/) || [])[1] }),
  giresun: (html) => all(/data-firma-name="([^"]*)"[^>]*?data-firma-website="([^"]*)"/g, html).map((m) => ({ legal: m[1], site: m[2] })),
  bilimpark: (html) => String(html).split('<div class="firm-card mb-4">').slice(1).map((card) => ({ legal: (card.match(/<h3 class="firm-name">([\s\S]*?)<\/h3>/) || [])[1], sector: (card.match(/Ana Faaliyet Alanı: <\/span>([^<]*)/) || [])[1], site: (card.match(/<a href="(https?:\/\/[^"]+)"[^>]*rel="nofollow"/) || [])[1] })),
  // A card made from another firm's card can keep that firm's title: when neither the page address nor the website has anything of the title, the page address gives the name.
  bursa: (html) => all(/<a href="https:\/\/bursateknopark\.com\/firma\/([^"/]+)\/?" title="([^"]+)"[\s\S]*?<\/a>[\s\S]*?<a href="([^"]*)"/g, html).map(([, page, title, site]) => {
    const plain = (t) => t.toLocaleLowerCase('tr').normalize('NFD').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
    const own = title.split(/\s+/).some((word) => plain(word).length > 2 && (plain(page) + plain(site)).includes(plain(word)));
    return { legal: own ? title : page.split('-').slice(0, 2).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ').replace(/ Yazilim$/, ' Yazılım'), site };
  }),
  burdur: (html) => all(/<h1[^>]*>([^<]*)<\/h1>\s*<p class="text-gray-500 text-sm">([\s\S]*?)<\/p>/g, html).map((m) => ({ legal: m[1], sector: clean(m[2]).split(':')[1] })),
  // One sentence for each: "… firması Boreal Ormancılık'a çalışmalarında başarılar dileriz".
  kastamonu: (html) => all(/elementskit-box-style-content">([\s\S]*?)<\/div>/g, html).map((m) => clean(m[1]).match(/firması (?:yeni |firması )?(.+?)\.?(?:[’'‘´]\p{L}{1,3}| firmasına) çalışma/u)).filter(Boolean).map((m) => ({ legal: m[1] })),
  maras: (html) => all(/<h5 class="company-name[^"]*">\s*<a href="[^"]*"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<p class="text-muted[^"]*"[^>]*>([\s\S]*?)<\/p>([\s\S]*?)company-card-actions/g, html).map((m) => ({ legal: m[1], sector: m[2], site: (m[3].match(/fa-globe[\s\S]*?<a href="([^"]+)"/) || [])[1] })),
  konya: (text) => { const d = JSON.parse(text); const fields = new Map(d.categories.map((c) => [String(c.id), c.name])); return d.companies.map((c) => ({ legal: c.name, sector: fields.get(String(c.category)), site: (String(c.contact).match(/'web': '([^']*)'/) || [])[1] })); },
  gazi: (text) => JSON.parse(text).data.unitUIPage.flatMap((p) => p.unitUi).map((x) => x.unit).filter((u) => u.activeIs).map((u) => ({ legal: u.name, site: clean(u.description).replace(/^https?:\/\/(?=https?:)/, ''), sector: { 769: 'sağlık', 770: 'savunma', 771: 'haberleşme', 772: 'enerji', 767: 'yazılım' }[u.activityArea] || '' })),
  budotek: (html) => String(html).split(/<h5[^>]*class="vc_custom_heading"[^>]*>/).slice(1).map((card) => ({ legal: card.split('</h5>')[0], sector: (card.match(/Sektör:<\/strong>([^<]*)/) || [])[1], site: (card.split('WEB S')[0].match(/cz_btn[^>]*href="([^"]+)"/) || [])[1] })),
  duzce: (text) => JSON.parse(text).map((x) => ({ page: x.link, legal: x.title.rendered })),
  duzcePage: (html) => ({ site: (clean((String(html).split('<main')[1] || String(html)).split('<footer')[0]).match(/@\S+\s+((?:https?:\/\/|www\.)\S+)/) || [])[1] }),
  kapadokya: (html) => all(/<div class="firma-card">[\s\S]*?<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g, html).map((m) => ({ legal: m[1], sector: m[2] })),
  karaman: (html) => all(/<a class="bcard" href="\/girisimcilerimiz\/[^"]+">[\s\S]*?<h3>([\s\S]*?)<\/h3>\s*<div class="sect">([\s\S]*?)<\/div>/g, html).map((m) => ({ legal: m[1], sector: firstField(m[2].replace(/\//g, ',')) })),
  iskenderun: (html) => all(/class="company-card[^"]*">[\s\S]*?<h4>([\s\S]*?)<\/h4>/g, html).map((m) => ({ legal: m[1] })),
  antalyaOsb: (html) => all(/<h6 class="post__title"><a href="[^"]+">([\s\S]*?)<\/a>/g, html).map((m) => ({ legal: m[1] })),
  balikesir: (html) => String(html).split('<h3 class="company-name">').slice(1).map((card) => ({ legal: card.split('</h3>')[0], site: (card.match(/<a href="([^"]+)"[^>]*class="company-website"/) || [])[1] })),
  aydin: (html) => all(/<div class="firms" data-category="([^"]*)">\s*<a href="(firmalar\.php\?id=\d+)">[\s\S]*?<div class="hover-text[^"]*">([\s\S]*?)<\/div>/g, html).map((m) => ({ page: `https://www.aduteknokent.com/pages/firmalarimiz/${m[2]}`, legal: m[3], sector: m[1] })),
  aydinPage: (html) => {
    const text = clean(html);
    const team = Number((text.match(/Toplam çalışan:\s*(\d{1,4})/) || [])[1]);
    return { founded: Number((text.match(/Kuruluş tarihi:\s*\d\d\.\d\d\.((?:19|20)\d\d)/) || [])[1]) || null, team: team || null, site: (text.split('Toplam çalışan:')[1] || '').split(' Menü ')[0].match(/(?:https?:\/\/|www\.)\S+/)?.[0] };
  },
  ari: (html) => String(html).split('custom-blue-gradient rounded-lg').slice(1).map((card) => ({
    legal: (card.match(/<span class="sr-only">([\s\S]*?) detaylarını/) || [])[1],
    short: (card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [])[1],
    page: (card.match(/href="(https:\/\/firmalar\.ariteknokent\.com\.tr\/companies\/[^"/]+)"/) || [])[1],
    site: (card.match(/href="([^"]+)"[^>]*>\s*<img[^>]*alt="Website"/) || [])[1],
    sector: (card.match(/bg-white text-blue-800">([\s\S]*?)<\/span>/) || [])[1],
  })).filter((c) => c.page),
  // The page names a manager and an e-mail address too: only these two are read.
  ariPage: (html) => {
    if (/^\s*\{/.test(html)) return { site: (JSON.parse(html).company || {}).website };
    const at = (label) => clean((html.match(new RegExp(`${label}:</p>\\s*<p>([\\s\\S]*?)</p>`)) || [])[1]);
    const founded = Number((at('Kuruluş Tarihi').match(/\b(?:19|20)\d\d\b/) || [])[0]) || null;
    const team = at('Çalışan Sayısı');
    return { founded, team: /^\d{1,5}$/.test(team) && Number(team) ? Number(team) : null };
  },
  // "Engineering and biotechnology" is one heading there: the name says which.
  ankara: (html) => all(/<a class="company-card" href="(\/firma\/[^"]+)"[^>]*>[\s\S]*?<h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p>/g, html).map((m) => ({
    page: `https://www.ankarateknokent.com${m[1]}`, legal: m[2], sector: { 'Mühendislik ve biyoteknoloji': '', 'Ziraat ve veterinerlik': 'tarım' }[clean(m[3])] ?? m[3],
  })),
  ankaraPage: (html) => ({ site: (html.match(/<dt>Web sitesi<\/dt><dd><a href="([^"]*)"/) || [])[1] }),
  entertech: (html) => all(/class="firmalar-popup" data-id="(\d+)">\s*<img[^>]*alt="([^"]*)"/g, html).map((m) => ({ page: m[1], legal: m[2] })),
  // An e-mail address and a phone number stand there too: only these three are read.
  entertechPage: (html) => {
    const at = (label) => (html.match(new RegExp(`<strong>${label}:</strong>([\\s\\S]*?)</p>`)) || [])[1] || '';
    const field = clean(at('Faaliyet Alanı')).split(',')[0];
    return {
      site: clean(at('Web Sitesi')), founded: Number((clean(at('Kuruluş Yılı')).match(/\b(?:19|20)\d\d\b/) || [])[0]) || null,
      sector: /^Dijital Güvenlik/.test(field) ? 'siber' : /^İş Süreci|^Yapay|^Bilişim/.test(field) ? 'yazılım' : /^Sürdür/.test(field) ? 'enerji' : field,
    };
  },
  hacettepe: (html) => all(/class="firma_adi"><a href="(\/tr\/firma\/[^"]+)">([\s\S]*?)<\/a>/g, html).map((m) => ({ page: `https://www.hacettepeteknokent.com.tr${m[1]}`, legal: m[2] })),
  hacettepePage: (html) => ({ site: clean((html.match(/fa-arrow-pointer"><\/i>([^<]*)/) || [])[1]) }),
  antalya: (html) => all(/<h3 class="title">([\s\S]*?)<\/h3>\s*<p><a class="button" href="([^"]+)"/g, html).map((m) => ({ legal: m[1], page: m[2] })),
  antalyaPage: (html) => ({ site: (String(html).split('discus-content')[1] || '').split('discus-photogallery')[0].match(/href="(https?:\/\/[^"]+)"/)?.[1] }),
  ulutek: (html) => all(/firma-unvan"><a href="(\/firma\/[^"]+)">([\s\S]*?)<\/a>/g, html).map((m) => ({ page: `https://ulutekpartnerim.com${m[1]}`, legal: m[2] })),
  ulutekPage: (html) => ({ site: (html.match(/<a href="(https?:\/\/[^"]+)"[^>]*><i class="bi bi-globe"/) || [])[1] }),
  // The card names an e-mail address too: only the name, the first field and the website are read.
  gaziantep: (html) => String(html).split('class="firma-item"').slice(1).map((card) => ({
    legal: (card.match(/data-title="([^"]*)"/) || [])[1],
    sector: (JSON.parse(decodeHtml((card.match(/data-categories="([^"]*)"/) || [])[1] || '[]')) || [])[0],
    site: clean((card.match(/>language<\/span>([^<]*)/) || [])[1]),
  })),
  samsun: (html) => all(/grid-item ([a-z]+)">\s*<div class="partner-logo">\s*<a title="([^"]*)" href="(https:\/\/www\.samsunteknopark\.com\/firma\/[^"]+)"/g, html).map((m) => ({ page: m[3], legal: m[2], sector: SAMSUN[m[1]] })),
  // A manager, a phone number and an e-mail address stand there too: only the website is read.
  // The address of the site often stands there without "https://".
  samsunPage: (html) => ({ site: (html.match(/href="((?:https?:\/\/|www\.)[^"]+)">\s*<i class="fa-solid fa-globe/) || [])[1] }),
  firat: (html) => all(/<td width="\d+">([\s\S]*?)<\/td>/g, html).map((m) => ({ legal: m[1] })).filter((c) => /\p{L}{3}/u.test(clean(c.legal))),
  innopark: (html) => all(/<a\s+class="company-card"([^>]*)>[\s\S]*?<strong>([\s\S]*?)<\/strong>/g, html).map((m) => ({ legal: m[2], sector: (m[1].match(/card-sector="([^"]*)"/) || [])[1], site: (m[1].match(/href="([^"]*)"/) || [])[1] })),
  ata: (html) => String(html).split('class="course-list-item"').slice(1).map((card) => {
    const [, page, legal] = card.match(/course-list-info__title"><a\s+href="([^"]*)">([\s\S]*?)<\/a>/) || [];
    return { page, legal, sector: (card.match(/badge-beginner"[^>]*>([\s\S]*?)<\/span>/) || [])[1], site: (card.match(/fa-globe[\s\S]*?<a href="([^"]*)"/) || [])[1] };
  }).filter((c) => c.page),
  // It files software firms under "Food": the name comes first where it says something.
  cukurova: (html) => all(/<a href="(https:\/\/cukurovateknokent\.com\/[^"]+)" title="([^"]*)" class="vc_gitem-link[^>]*><\/a><img[^>]*alt="([^"]*)"/g, html).map((m) => ({ page: m[1], legal: m[2], sector: sectorFromName(m[2]) ? '' : m[3] })),
  cukurovaPage: (html) => ({ site: (html.match(/<a href="(https?:\/\/[^"]+)"[^>]*><span>Web Site/) || [])[1] }),
  marmara: (html) => String(html).split('<article class="elementor-post').slice(1).map((card) => {
    const [, site, legal] = card.match(/elementor-post__title">\s*<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/) || [];
    return { legal, site: String(site || '').replace(/#new_tab$/, ''), sector: (card.match(/elementor-post__badge">([^<]*)/) || [])[1] };
  }),
  // Its fields are numbers, named in the filter above the list. With several of them only a clear one counts.
  kocaeli: (html) => {
    const names = new Map(all(/value="(\d+)"[^>]*data-filter-type="activity" data-filter-option-label="([^"]*)"/g, html).map((m) => [m[1], decodeHtml(m[2])]));
    return all(/data-company-activities="([\d,]*)"[^>]*><a class="company-card__link" href="(\/firma-detay\.aspx\?id=\d+)"[^>]*title="([^"]*)"/g, html).map((m) => {
      const fields = new Map(m[1].split(',').map((n) => [sectorOf(names.get(n) || ''), names.get(n)]).filter(([field]) => field));
      if (fields.size > 1) fields.delete('Software');
      return { page: `https://kouteknopark.com${m[2]}`, legal: m[3], sector: fields.size === 1 ? [...fields.values()][0] : '' };
    });
  },
  kocaeliPage: (html) => ({ site: (html.match(/href="(https?:\/\/[^"]+)"[^>]*>\s*Firmanın Web Sitesi/) || [])[1] }),
  pamukkale: (html) => all(/<h2 class="elementor-heading-title[^>]*><a href="(https:\/\/www\.pauteknokent\.com\.tr\/firma\/[^"]+)">([\s\S]*?)<\/a><\/h2>([\s\S]*?)<\/ul>/g, html).map((m) => {
    const at = (icon) => clean((m[3].match(new RegExp(`${icon}"></i>\\s*</span>\\s*<span class="elementor-icon-list-text">([\\s\\S]*?)</span>`)) || [])[1]);
    return { page: m[1], legal: m[2], sector: at('fa-building'), site: at('icon-cursor') };
  }),
  // Both lists also carry people, phones and e-mails: none of that is read.
  teknoparkAnkara: (json, sectors) => {
    const field = new Map((sectors ? JSON.parse(sectors).data : []).map((x) => [x.Id, x.Adi]));
    const now = new Date().toISOString().slice(0, 10);
    return JSON.parse(json).data.map((c) => ({ legal: clean(c.Unvan), site: /[a-z0-9]\.[a-z]/i.test(c.Websitesi || '') ? c.Websitesi : '', sector: field.get(c.AnaSektorTanimi_Id), founded: Number(String(c.KurulusTarihi || '').slice(0, 4)) || null, incubator: Boolean(c.KuluckaBaslangicTarihi) && String(c.KuluckaBitisTarihi || '9999').slice(0, 10) >= now }));
  },
  atap: (json) => JSON.parse(json).Items.filter((c) => c.IsActive !== false).map((c) => {
    const parts = clean(c.Name).split(/\s+\/\s+/);
    const person = parts.length > 1 && bare(parts[parts.length - 1]) === bare(clean(c.Executive));
    return { legal: person ? parts.slice(0, -1).join(' / ') : clean(c.Name), site: c.Website, founded: Number(c.EstablishedYear) || null, incubator: /kuluçka/i.test(c.Sector || '') };
  }),
  depark: (html) => String(html).split('<div class="firma-card"').slice(1).map((card) => ({ legal: clean((card.match(/<h3 class="firma-title">([^<]*)/) || [])[1]), sector: (card.match(/data-sektor="([^",]*)/) || [])[1], site: (card.match(/data-websitesi="([^"]*)"/) || [])[1] })),
  ostim: (html) => all(/<a href="(https:\/\/ostimteknopark\.com\.tr\/tr\/company\/firmalar-119\/[^"]+)">[\s\S]*?<span class="title">([\s\S]*?)<\/span>/g, html).map((m) => ({ page: m[1], legal: clean(m[2]) })),
  // Phone and e-mail stand in the same list and are not read.
  ostimPage: (html) => ({ site: all(/<a target="_blank" href="(https?:\/\/[^"]+)"/g, (String(html).split('İletişim Bilgileri')[1] || '').split('</ul>')[0]).map((m) => m[1]).find((u) => !/@|google|goo\.gl|maps|linkedin|facebook|instagram|twitter|ostimteknopark/i.test(u)) }),
  canakkale: (html) => all(/<a href="([^"]*)"[^>]*title="([^"]+)" style/g, html).map((m) => ({ legal: m[2], site: /^\/\//.test(m[1]) ? `https:${m[1]}` : '' })),
};
const SAMSUN = { tarim: 'tarım', medikal: 'medikal', enerji: 'enerji', yazilim: 'yazılım', makine: 'makine', diger: '' };
// The fields of Hacettepe's directory. A firm stands under several: the one that
// says most comes first.
// Its incubator page (budotek.com.tr/girisimofisi) shows logos without a written name. Read by eye, 24 December 2026.
const BUDOTEK_LOGOS = ['Finatech', 'Pralum', 'LTTECH Engineering & Consulting', 'VisuConnect', 'OptiLoad', 'Meksis', 'Roboritma', 'Montek', 'SimiCAD', 'Mona Yazılım', 'Inofa Technology', 'PowerGIS'];
const HACETTEPE = [['saglik_ilac_medikal-26', 'sağlık'], ['savunma_sanayi_havacilik-27', 'savunma'], ['gida_sanayi-20', 'gıda'], ['enerji-19', 'enerji'], ['kimya_kozmetik_temizlik-22', 'kimya'], ['telekomunikasyon-28', 'telekom'],
  ['elektronik-17', 'elektronik'], ['otomotiv_makine-25', 'makine'], ['medya_iletisim-24', 'medya'], ['insaat_muhendislik_mimarlik-21', 'mühendislik'], ['madencilik-23', ''], ['yazilim-29', 'yazılım'], ['bilgisayar_ve_iletisim_teknolojileri-16', 'yazılım'], ['danismanlik-18', ''], ['diger-30', '']];
const ANTALYA = ['ar-ge-1-binasi', 'ar-ge-2-ulugbey-binasi', 'ar-ge-3-binasi', 'ar-ge-4-binasi', 'ar-ge-5-binasi', 'ar-ge-6-binasi', 'ar-ge-7-binasi', 'ar-ge-8-binasi', 'ar-ge-9-binasi', 'ar-ge-12-binasi', 'go-girisim-ofisi', 'girisimcilik-ve-kulucka-merkezi1', 'girisimcilik-ve-kulucka-merkezi'];
const MERSIN = [['menu/bilisim', 'yazılım'], ['menu/makine', 'makine'], ['menu/tip', 'sağlık'], ['menu/medikal', 'sağlık'], ['menu/biyoteknoloji', 'biyo'], ['gida', 'gıda'], ['menu/kimya', 'kimya'], ['menu/elektronik', 'elektronik'], ['menu/savunma-sanayi', 'savunma'], ['menu/enerji', 'enerji'], ['menu/lojistik', 'lojistik']];
const SAMSUN_LISTS = [['atakum-yerleskesi/arge-firmalarimiz', false], ['ondokuz-mayis-yerleskesi/ar-ge-firmalarimiz', false], ['ondokuz-mayis-yerleskesi/ur-ge-firmalarimiz', false], ['atakum-yerleskesi/girisim-ofisi', true], ['atakum-yerleskesi/akademik-girisim-ofisi', true], ['ondokuz-mayis-yerleskesi/girisim-ofisi', true], ['ondokuz-mayis-yerleskesi/akademik-girisim-ofisi', true]];
// Several pages with a list each; a firm that stands on two of them counts once.
async function lists(urls, get, read) {
  const byPage = new Map();
  for (const [url, more] of urls) for (const c of read(await get(url))) if (!byPage.has(c.page || c.legal)) byPage.set(c.page || c.legal, { ...c, ...more });
  return [...byPage.values()];
}

// A second list of the same park, the one of its incubator, writes short names: "Add4 Med"
// for "ADD4MED SAĞLIK TEKNOLOJİLERİ". Only firms the first list doesn't have are added.
function withMore(firms, more) {
  const known = firms.map((c) => bare(withoutForm(clean(c.legal))));
  const isNew = (c) => {
    const name = bare(withoutForm(clean(c.legal)));
    const core = name.replace(/(teknoloji|teknolojileri|yazilim|tech)$/, '');
    return !known.some((k) => k === name || k === core || (core.length > 4 && k.startsWith(core)));
  };
  return [...firms, ...more.filter(isNew)];
}
// Teknopark İstanbul began to answer programs with a bot check on 24 December 2026. That is
// left alone: its list is kept as it stood when the page still opened, and nothing asks for it
// since. To renew it, read the page in a browser and write the file again.
const ISTANBUL = require('./data/teknopark-istanbul.json').firms.map(([legal, sector, incubator]) => ({ legal, sector, incubator: Boolean(incubator) }));

const PARKS = [
  { id: 'odtu', name: 'ODTÜ Teknokent', city: 'Ankara', url: 'https://odtuteknokent.com.tr/tr/firmalar/tum-firmalar.php', read: async (get) => parse.odtu(await get('https://odtuteknokent.com.tr/assets/data/companies.json')) },
  { id: 'bilkent', name: 'Bilkent CYBERPARK', city: 'Ankara', url: 'https://www.cyberpark.com.tr/firma-arsiv', read: (get) => pages(get, (n) => `https://www.cyberpark.com.tr/firma-arsiv${n ? `/${n + 1}` : ''}`, parse.bilkent) },
  { id: 'ytu', name: 'Yıldız Teknopark', city: 'Istanbul', url: 'https://www.yildizteknopark.com.tr/firmalarimiz', read: async (get) => {
    const firms = await pages(get, (n) => `https://www.yildizteknopark.com.tr/firmalarimiz${n ? `?per_page=${n * 36}` : ''}`, parse.ytu);
    return withMore(firms, parse.startupHouse(await get('https://ytustartuphouse.com.tr/girisimler')));
  } },
  { id: 'bilisim-kocaeli', name: 'Bilişim Vadisi Kocaeli', city: 'Kocaeli', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/kocaeli/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/kocaeli/')) },
  { id: 'bilisim-istanbul', name: 'Bilişim Vadisi İstanbul', city: 'Istanbul', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/istanbul/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/istanbul/')) },
  { id: 'bilisim-izmir', name: 'Bilişim Vadisi İzmir', city: 'Izmir', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/izmir/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/izmir/')) },
  { id: 'bilisim-baku', name: 'Bilişim Vadisi Bakü', city: 'Baku', country: 'Azerbaijan', url: 'https://bilisimvadisi.com.tr/hakkimizda/firmalar/baku/', read: async (get) => parse.bilisim(await get('https://bilisimvadisi.com.tr/hakkimizda/firmalar/baku/')) },
  // Its bot check turns our reader away: the list is from one visit on 23 Dec 2026 and stays as it was.
  { id: 'istanbul', name: 'Teknopark İstanbul', city: 'Istanbul', url: 'https://www.teknoparkistanbul.com.tr/firmalar', read: async () => ISTANBUL },
  { id: 'erciyes', name: 'Erciyes Teknopark', city: 'Kayseri', url: 'https://erciyesteknopark.com/firmalarimiz/', read: async (get) => parse.erciyes(await get('https://erciyesteknopark.com/firmalarimiz/')) },
  { id: 'izmir', name: 'Teknopark İzmir', city: 'Izmir', url: 'https://www.teknoparkizmir.com.tr/en/companies', read: async (get) => parse.izmir(await get('https://www.teknoparkizmir.com.tr/en/companies')) },
  { id: 'ari', name: 'İTÜ ARI Teknokent', city: 'Istanbul', url: 'https://firmalar.ariteknokent.com.tr/', read: async (get) => [...await pages(get, (n) => `https://firmalar.ariteknokent.com.tr/${n ? `?page=${n + 1}` : ''}`, parse.ari), ...await pages(get, (n) => `https://www.ariteknokent.com.tr/tr/teknoloji-firmalari/teknokentli-firmalar${n ? `?page=${n + 1}` : ''}`, parse.ariAll)], page: (c) => c.page, detail: parse.ariPage },
  { id: 'gosb', name: 'GOSB Teknopark', city: 'Kocaeli', url: 'https://gosbteknopark.com/firmalar', read: (get) => pages(get, (n) => `https://gosbteknopark.com/firmalar${n ? `?page=${n}` : ''}`, parse.gosb), page: (c) => new URL(c.page, 'https://gosbteknopark.com').href, detail: parse.gosbPage },
  { id: 'ankara', name: 'Ankara Üniversitesi Teknokent', city: 'Ankara', url: 'https://www.ankarateknokent.com/firmalar', read: async (get) => parse.ankara(await get('https://www.ankarateknokent.com/firmalar')), page: (c) => c.page, detail: parse.ankaraPage },
  { id: 'entertech', name: 'Entertech İstanbul Teknokent', city: 'Istanbul', url: 'https://entertech.com.tr/firmalarimiz/', read: async (get) => parse.entertech(await get('https://entertech.com.tr/firmalarimiz/')), page: () => 'https://entertech.com.tr/wp-admin/admin-ajax.php', form: (c) => ({ action: 'get_firm_details', post_id: c.page }), detail: parse.entertechPage },
  { id: 'hacettepe', name: 'Hacettepe Teknokent', city: 'Ankara', url: 'https://www.hacettepeteknokent.com.tr/tr/firma_rehberi', read: (get) => lists(HACETTEPE.map(([at, sector]) => [`https://www.hacettepeteknokent.com.tr/tr/firma_rehberi/${at}`, { sector }]), get, parse.hacettepe), page: (c) => c.page, detail: parse.hacettepePage },
  { id: 'antalya', name: 'Antalya Teknokent', city: 'Antalya', url: 'https://www.antalyateknokent.com.tr/tr/firmalar', read: (get) => lists(ANTALYA.map((at) => [`https://www.antalyateknokent.com.tr/tr/${at}`, { incubator: /kulucka|girisim-ofisi/.test(at) }]), get, parse.antalya), page: (c) => c.page, detail: parse.antalyaPage },
  // robots.txt asks to leave out two of its companies.
  { id: 'mersin', name: 'Mersin Technoscope', city: 'Mersin', url: 'https://www.technoscope.com.tr/firmalar/', page: (c) => c.page, detail: parse.mersinPage, read: async (get) => {
    const out = [];
    for (const [at, sector] of MERSIN) for (const c of await pages(get, (n) => `https://www.technoscope.com.tr/${at}/${n ? `?SayfaNo=${n + 1}` : ''}`, parse.mersin, 12)) if (!out.some((x) => x.page === c.page)) out.push({ ...c, sector });
    return out;
  } },
  { id: 'ulutek', name: 'Ulutek Teknopark', city: 'Bursa', url: 'https://ulutekpartnerim.com/firmalar', read: async (get) => (await pages(get, (n) => `https://ulutekpartnerim.com/firmalar${n ? `?page=${n + 1}` : ''}`, parse.ulutek)).filter((c) => !/\/firma\/(butad-teknoloji|teknosab-lojistik)/.test(c.page)), page: (c) => c.page, detail: parse.ulutekPage },
  { id: 'gaziantep', name: 'Gaziantep Teknopark', city: 'Gaziantep', url: 'https://www.gaziantepteknopark.com.tr/firma-rehberi', read: async (get) => parse.gaziantep(await get('https://www.gaziantepteknopark.com.tr/firma-rehberi')) },
  { id: 'kocaeli', name: 'Kocaeli Üniversitesi Teknopark', city: 'Kocaeli', url: 'https://kouteknopark.com/firmalarimiz', read: async (get) => parse.kocaeli(await get('https://kouteknopark.com/firmalarimiz')), page: (c) => c.page, detail: parse.kocaeliPage },
  { id: 'samsun', name: 'Samsun Teknopark', city: 'Samsun', url: 'https://www.samsunteknopark.com/atakum-yerleskesi/arge-firmalarimiz', read: (get) => lists(SAMSUN_LISTS.map(([at, incubator]) => [`https://www.samsunteknopark.com/${at}`, { incubator }]), get, parse.samsun), page: (c) => c.page, detail: parse.samsunPage },
  { id: 'ata', name: 'Ata Teknokent', city: 'Erzurum', url: 'https://www.atateknokent.com.tr/tr/firmalar', read: (get) => pages(get, (n) => `https://www.atateknokent.com.tr/tr/firmalar?sayfa=${n + 1}`, parse.ata) },
  { id: 'marmara', name: 'Marmara Teknokent', city: 'Kocaeli', url: 'https://marmarateknokent.com.tr/firmalar/', read: async (get) => parse.marmara(await get('https://marmarateknokent.com.tr/firmalar/')) },
  { id: 'cukurova', name: 'Çukurova Teknokent', city: 'Adana', url: 'https://cukurovateknokent.com/firmalar/', read: async (get) => parse.cukurova(await get('https://cukurovateknokent.com/firmalar/')), page: (c) => c.page, detail: parse.cukurovaPage },
  { id: 'pamukkale', name: 'Pamukkale Teknokent', city: 'Denizli', url: 'https://www.pauteknokent.com.tr/teknoloji-firmalari', read: (get) => pages(get, (n) => `https://www.pauteknokent.com.tr/teknoloji-firmalari${n ? `/page/${n + 1}` : ''}`, parse.pamukkale) },
  { id: 'firat', name: 'Fırat Teknokent', city: 'Elazığ', url: 'https://firatteknokent.com.tr/firmalar/', read: async (get) => parse.firat(await get('https://firatteknokent.com.tr/firmalar/')) },
  { id: 'konya-innopark', name: 'InnoPark Konya', city: 'Konya', url: 'https://innopark.com.tr/firmalarimiz', read: async (get) => parse.innopark(await get('https://innopark.com.tr/firmalarimiz')) },
  // The first page shows twenty of them; each field has its own page.
  { id: 'canakkale', name: 'Çanakkale Teknopark', city: 'Çanakkale', url: 'https://www.canakkaleteknopark.com.tr/firmalar', read: (get) => lists(['', '/biyoteknoloji', '/denizcilik', '/dijital-icerik-gelistirme', '/elektronik-makine-techizat', '/insaat-211634', '/kimya', '/tarim', '/yazilim'].map((at) => [`https://www.canakkaleteknopark.com.tr/firmalar${at}`]), get, parse.canakkale) },
  // Its page asks for the next twelve with a key that stands on the page.
  { id: 'depark', name: 'DEPARK', city: 'Izmir', url: 'https://www.depark.com/firmalarimiz/', read: async (get) => {
    const first = await get('https://www.depark.com/firmalarimiz/');
    const nonce = (first.match(/ajaxNonce = '(\w+)'/) || [])[1];
    const last = Math.min(60, Number((first.match(/totalPages: (\d+)/) || [])[1]) || 1);
    const out = parse.depark(first);
    for (let n = 2; n <= last; n++) out.push(...parse.depark(JSON.parse(await get('https://www.depark.com/wp-admin/admin-ajax.php', { action: 'firmalar_get_posts', nonce, paged: n, posts_per_page: 12, search: '', sektor: '' })).data.html));
    return out;
  } },
  { id: 'teknopark-ankara', name: 'Teknopark Ankara', city: 'Ankara', url: 'https://www.teknoparkankara.com.tr/firmalar', read: async (get) => parse.teknoparkAnkara(await get('https://app-tweb.teknoparkankara.com.tr/public/firma-istatistikleri/firmalar?lang=tr'), await get('https://app-tweb.teknoparkankara.com.tr/public/firma-istatistikleri/sektorler?lang=tr')) },
  { id: 'atap', name: 'ATAP Eskişehir', city: 'Eskişehir', url: 'https://atap.com.tr/firmalar', read: async (get) => parse.atap(await get('https://atap.com.tr/api/PortalCompanies/GetFilteredData', '{"first":0,"rows":5000}')) },
  { id: 'ostim', name: 'OSTİM Teknopark', city: 'Ankara', url: 'https://ostimteknopark.com.tr/tr/firmalar-119', read: async (get) => parse.ostim(await get('https://ostimteknopark.com.tr/tr/firmalar-119')), page: (c) => c.page, detail: parse.ostimPage },
  { id: 'biruni', name: 'Biruni Teknopark', city: 'Istanbul', url: 'https://biruniteknopark.com/en/Firm/Firms', read: async (get) => parse.biruni(await get('https://biruniteknopark.com/en/Firm/Firms')), page: (c) => c.page, detail: parse.biruniPage },
  { id: 'manisa', name: 'Manisa Teknokent', city: 'Manisa', url: 'https://manisateknokent.com.tr/tr/firmalar', read: (get) => lists([['https://manisateknokent.com.tr/en/companies'], ['https://manisateknokent.com.tr/tr/firmalar']], get, parse.manisa) },
  { id: 'medeniyet', name: 'Medeniyet Teknopark', city: 'Istanbul', url: 'https://medeniyetteknopark.com/tr/arge-firmalari/', read: (get) => lists([['arge', false], ['kulucka', true]].map(([at, incubator]) => [`https://medeniyetteknopark.com/tr/${at}-firmalari/`, { incubator }]), get, parse.medeniyet) },
  { id: 'aydin', name: 'ADÜ Teknokent', city: 'Aydın', url: 'https://www.aduteknokent.com/pages/firmalarimiz/firmalarimiz.php', read: async (get) => parse.aydin(await get('https://www.aduteknokent.com/pages/firmalarimiz/firmalarimiz.php')), page: (c) => c.page, detail: parse.aydinPage },
  { id: 'malatya', name: 'Malatya Teknokent', city: 'Malatya', url: 'https://malatyateknokent.com.tr/firmalar', read: (get) => pages(get, (n) => `https://malatyateknokent.com.tr/firmalar/${n + 1}`, parse.malatya, 12), page: (c) => c.page, detail: parse.malatyaPage },
  { id: 'tokat', name: 'Tokat Teknopark', city: 'Tokat', url: 'https://www.tokatteknopark.com/firmalar/', read: async (get) => parse.tokat(await get('https://www.tokatteknopark.com/firmalar/')) },
  { id: 'kirikkale', name: 'Kırıkkale Teknopark', city: 'Kırıkkale', url: 'https://kirikkaleteknopark.com/firma-rehberi/', read: async (get) => parse.kirikkale(await get('https://kirikkaleteknopark.com/firma-rehberi/')) },
  { id: 'nigde', name: 'Niğde Teknopark', city: 'Niğde', url: 'https://www.nigdeteknopark.com/firmalar/', read: async (get) => parse.nigde(await get('https://www.nigdeteknopark.com/firmalar/')) },
  { id: 'aso', name: 'ASO Teknopark', city: 'Ankara', url: 'https://asoteknopark.com.tr/?page_id=1606', read: async (get) => parse.aso(await get('https://asoteknopark.com.tr/?page_id=1606')) },
  { id: 'bolu', name: 'Bolu Teknokent', city: 'Bolu', url: 'https://boluteknokent.com.tr/firmalar', read: async (get) => parse.bolu(await get('https://boluteknokent.com.tr/firmalar')) },
  { id: 'zafer', name: 'Zafer Teknopark', city: 'Afyonkarahisar', url: 'https://www.zaferteknopark.com.tr/firmalar/', read: async (get) => parse.zafer(await get('https://www.zaferteknopark.com.tr/firmalar/')) },
  { id: 'tekirdag', name: 'NKÜ Teknopark', city: 'Tekirdağ', url: 'https://nkuteknopark.com.tr/firmalar/', read: async (get) => parse.tekirdag(await get('https://nkuteknopark.com.tr/firmalar/')) },
  { id: 'mugla', name: 'Muğla Teknopark', city: 'Muğla', url: 'https://www.muglateknopark.com.tr/firmalar', read: async (get) => parse.mugla(await get('https://www.muglateknopark.com.tr/firmalar')), page: (c) => c.page, detail: parse.muglaPage },
  { id: 'van', name: 'Van Teknokent', city: 'Van', url: 'https://www.vanteknokent.com/firmalarimiz', read: async (get) => parse.van(await get('https://www.vanteknokent.com/firmalarimiz')) },
  { id: 'yalova', name: 'Yalova Teknopark', city: 'Yalova', url: 'https://www.yalovateknopark.com.tr/firmalar', read: async (get) => parse.yalova(await get('https://www.yalovateknopark.com.tr/firmalar')), page: (c) => c.page, detail: parse.yalovaPage },
  { id: 'dijital', name: 'Dijitalpark Teknokent', city: 'Istanbul', url: 'https://www.dijitalparkteknokent.com.tr/firmalar', read: async (get) => parse.dijital(await get('https://www.dijitalparkteknokent.com.tr/firmalar')) },
  { id: 'ege', name: 'Ege Teknopark', city: 'Izmir', url: 'https://egeteknopark.com.tr/tr/firmalar', read: (get) => lists([['https://egeteknopark.com.tr/tr/firmalar'], ['https://egeteknopark.com.tr/tr/kulucka-firmalari', { incubator: true }]], get, parse.ege) },
  { id: 'karabuk', name: 'Karabük Teknokent', city: 'Karabük', url: 'https://karabukteknokent.com.tr/firmalarimiz/arge-firmalari', read: (get) => lists([['https://karabukteknokent.com.tr/firmalarimiz/arge-firmalari'], ['https://karabukteknokent.com.tr/firmalarimiz/kulucka-firmalari', { incubator: true }]], get, parse.karabuk), page: (c) => c.page, detail: parse.karabukPage },
  { id: 'sivas', name: 'Cumhuriyet Teknokent', city: 'Sivas', url: 'https://www.cumhuriyetteknokent.com/firmalar', read: async (get) => parse.sivas(await get('https://www.cumhuriyetteknokent.com/firmalar')), page: (c) => c.page, detail: parse.sivasPage },
  { id: 'giresun', name: 'Giresun Teknopark', city: 'Giresun', url: 'https://giresunteknopark.com/firmalarimiz.php', read: async (get) => parse.giresun(await get('https://giresunteknopark.com/firmalarimiz.php')) },
  { id: 'bilimpark', name: 'İzmir Bilimpark', city: 'Izmir', url: 'https://izmirbilimpark.com.tr/aktif-firmalar/', read: async (get) => parse.bilimpark(await get('https://izmirbilimpark.com.tr/aktif-firmalar/')) },
  { id: 'bursa', name: 'Bursa Teknopark', city: 'Bursa', url: 'https://bursateknopark.com/firmalar/', read: async (get) => parse.bursa(await get('https://bursateknopark.com/firmalar/')) },
  { id: 'burdur', name: 'MAKÜ-BAKA Teknokent', city: 'Burdur', url: 'https://teknokent.mehmetakif.edu.tr/content/17970/firmalarimiz', read: async (get) => parse.burdur(await get('https://teknokent.mehmetakif.edu.tr/content/17970/firmalarimiz')) },
  { id: 'kastamonu', name: 'Kastamonu Teknokent', city: 'Kastamonu', url: 'https://kastamonuteknokent.com.tr/firmalar/', read: async (get) => parse.kastamonu(await get('https://kastamonuteknokent.com.tr/firmalar/')) },
  // It answers any address it does not have, robots.txt too, with the same error page.
  { id: 'maras', name: 'Kahramanmaraş Teknokent', city: 'Kahramanmaraş', url: 'https://teknokentmaras.com/tr/Companies', read: async (get) => parse.maras(await get('https://teknokentmaras.com/tr/Companies')) },
  { id: 'konya', name: 'Konya Teknokent', city: 'Konya', url: 'https://www.konyateknokent.com.tr/firmalar.html', read: async (get) => parse.konya(await get('https://www.konyateknokent.com.tr/data/companies.asp')) },
  { id: 'gazi', name: 'Gazi Teknopark', city: 'Ankara', url: 'https://www.gaziteknopark.com.tr/', read: async (get) => parse.gazi(await get('https://api.gaziteknopark.com.tr/Unit/GetUnitByPaginationAll')) },
  { id: 'budotek', name: 'BÜDOTEK Teknopark', city: 'Istanbul', url: 'https://budotek.com.tr/girisimci-firmalarimiz/', read: async (get) => [...parse.budotek(await get('https://budotek.com.tr/girisimci-firmalarimiz/')), ...BUDOTEK_LOGOS.map((legal) => ({ legal, incubator: true }))] },
  { id: 'kutahya', name: 'Kütahya Tasarım Teknokent', city: 'Kütahya', url: 'https://dumlupinarteknokent.com/tr/girisimler', read: async (get) => parse.kutahya(await get('https://dumlupinarteknokent.com/tr/girisimler')) },
  { id: 'duzce', name: 'Düzce Teknopark', city: 'Düzce', url: 'https://www.duzceteknopark.com/firmalar/', read: (get) => pages(get, (n) => `https://www.duzceteknopark.com/wp-json/wp/v2/firmalar?per_page=100&_fields=title,link&page=${n + 1}`, parse.duzce, 1), page: (c) => c.page, detail: parse.duzcePage },
  { id: 'kapadokya', name: 'Kapadokya Teknopark', city: 'Nevşehir', url: 'https://kapadokyateknopark.com.tr/firmalar/', read: async (get) => parse.kapadokya(await get('https://kapadokyateknopark.com.tr/firmalar/')) },
  { id: 'karaman', name: 'Karaman Teknopark', city: 'Karaman', url: 'https://karamanteknopark.com.tr/girisimcilerimiz', read: async (get) => parse.karaman(await get('https://karamanteknopark.com.tr/girisimcilerimiz')) },
  { id: 'iskenderun', name: 'Teknopark İSTE', city: 'Hatay', url: 'https://teknoparkiste.com/?page=firmalar', read: async (get) => parse.iskenderun(await get('https://teknoparkiste.com/?page=firmalar')) },
  { id: 'antalya-osb', name: 'Antalya OSB Teknopark', city: 'Antalya', url: 'https://www.antalyaosbteknopark.com/tr/firmalar', read: async (get) => parse.antalyaOsb(await get('https://www.antalyaosbteknopark.com/tr/firmalar')) },
  { id: 'balikesir', name: 'Balıkesir Teknokent', city: 'Balıkesir', url: 'https://www.bauntek.com.tr/bauntek/firmalar', read: async (get) => parse.balikesir(await get('https://www.bauntek.com.tr/bauntek/firmalar')) },
  { id: 'zaim', name: 'Zaim Teknopark', city: 'Istanbul', url: 'https://zaimteknopark.com.tr/firmalar.html', read: async () => ZAIM },
  { id: 'marmara-uni', name: 'Marmara Üniversitesi Teknopark', city: 'Istanbul', url: 'https://www.marmaratek.com.tr/firmalar', read: async (get) => parse.marmaraUni(await get('https://www.marmaratek.com.tr/firmalar')) },
  { id: 'teknopol', name: 'Teknopol İstanbul', city: 'Istanbul', url: 'https://teknopolistanbul.com/firmalarimiz/', read: async (get) => parse.teknopol(await get('https://teknopolistanbul.com/firmalarimiz/')) },
  { id: 'itu-1773', name: '1773 İTÜ Teknopark', city: 'Istanbul', url: 'https://1773ituteknopark.com/firmalarimiz/', read: async (get) => parse.itu1773(await get('https://1773ituteknopark.com/firmalarimiz/')) },
  { id: 'asbu', name: 'ASBÜ Sosyokent', city: 'Ankara', url: 'https://www.asbusosyokent.com/firma-arsiv', read: async (get) => parse.asbu(await get('https://www.asbusosyokent.com/firma-arsiv')) },
  { id: 'cankiri', name: 'ÇAKÜ Teknokent', city: 'Çankırı', url: 'https://cakuteknokent.com.tr/', read: async (get) => parse.cankiri(await get('https://api.cakuteknokent.com.tr/api/companies')) },
  { id: 'agropark', name: 'Mersin Agropark', city: 'Mersin', url: 'https://www.mersinagropark.com/firmalar/firmalarimiz/', read: async (get) => parse.agropark(await get('https://www.mersinagropark.com/firmalar/firmalarimiz/')) },
  { id: 'silivri', name: 'Kadir Has Teknopark', city: 'Istanbul', url: 'https://khasteknopark.com.tr/firmalar/', read: async (get) => parse.silivri(await get('https://khasteknopark.com.tr/firmalar/')) },
  { id: 'osmaniye', name: 'Osmaniye Teknopark', city: 'Osmaniye', url: 'https://osmaniyeteknopark.com.tr/firmalar.php', read: async (get) => parse.osmaniye(await get('https://osmaniyeteknopark.com.tr/firmalar.php')) },
  { id: 'gaosb', name: 'Gaziantep OSB Teknokent', city: 'Gaziantep', url: 'https://osbteknokent.com.tr/firmalar/', read: async () => byHand(BY_HAND.gaosb) },
  { id: 'aksaray', name: 'Aksaray Teknopark', city: 'Aksaray', url: 'https://www.aksarayteknopark.com/firmalarimiz-2/', read: async () => byHand(BY_HAND.aksaray) },
  { id: 'bogazici', name: 'Boğaziçi Teknopark', city: 'Istanbul', url: 'https://bogaziciteknopark.com/firmalarimiz', read: async () => byHand(BY_HAND.bogazici) },
  { id: 'gtu', name: 'GTÜ Teknopark', city: 'Kocaeli', url: 'https://gtuteknopark.com/', read: async () => byHand(BY_HAND.gtu) },
  // Parks that publish no list: only the companies other open sources place there
  // (src/park-found.js). `partial`, so that nobody takes them for the whole park.
  { id: 'trabzon', name: 'Trabzon Teknokent', city: 'Trabzon', url: '', partial: true },
  { id: 'sakarya', name: 'Sakarya Teknokent', city: 'Sakarya', url: '', partial: true },
  { id: 'goller', name: 'Göller Bölgesi Teknokenti', city: 'Isparta', url: '', partial: true },
  { id: 'trakya', name: 'Trakya Teknopark', city: 'Edirne', url: '', partial: true },
  { id: 'dicle', name: 'Dicle Teknokent', city: 'Diyarbakır', url: '', partial: true },
  { id: 'sanliurfa', name: 'Şanlıurfa Teknokent', city: 'Şanlıurfa', url: '', partial: true },
  { id: 'corum', name: 'Çorum Teknokent', city: 'Çorum', url: '', partial: true },
  { id: 'zonguldak', name: 'Zonguldak Teknopark', city: 'Zonguldak', url: '', partial: true },
  { id: 'yozgat', name: 'Bozok Teknopark', city: 'Yozgat', url: '', partial: true },
  { id: 'kirklareli', name: 'Kırklareli Teknopark', city: 'Kırklareli', url: '', partial: true },
  { id: 'batman', name: 'Batman Teknokent', city: 'Batman', url: '', partial: true },
  { id: 'hatay', name: 'Hatay Teknokent', city: 'Antakya', url: '', partial: true },
  { id: 'igdir', name: 'Serhat Teknopark', city: 'Iğdır', url: 'https://serhatteknopark.com', partial: true },
  { id: 'aybu', name: 'AYBÜ Teknokent', city: 'Ankara', url: 'https://aybuteknokent.com.tr', partial: true },
  ...PARKS_ABROAD,
];

// The server of CYBERPARK forgets to send the certificate between its own and the
// trusted root. Browsers fetch it themselves, Node doesn't, so it is kept here
// (public, by Sectigo, until 2036). The check itself stays complete.
function addMissingLink() {
  if (!tls.setDefaultCACertificates) return;
  tls.setDefaultCACertificates([...tls.getCACertificates('default'), fs.readFileSync(path.join(__dirname, 'data', 'sectigo-dv-r36.pem'), 'utf8')]);
}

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
// Registered under a person's name, but with a site under a brand: the brand is the name.
function brandOf(legal, website) {
  const label = domainOf(website).split('.')[0];
  const words = clean(legal).split(/[\s.-]+/).map(bare).filter((w) => w.length > 2);
  return label.length > 3 && words.length < 4 && !NO_FIRM.test(plain(legal)) && !words.some((w) => bare(label).includes(w)) ? label[0].toUpperCase() + label.slice(1) : '';
}
// Written as the owner's name with the brand behind or before it, in a way no rule can tell apart.
const BRAND = {
  'Tusaş Motor Sanayi A.Ş.': 'TEI',
  'Ahmet Korkmaz Parametryc': 'Parametryc', 'Can Yılmaz FindPhoto': 'FindPhoto', 'Mahmut GÜLERCE Eticsoft': 'Eticsoft', 'HALİL KAYADUMAN A2I-Lab': 'A2I-Lab', 'ALİ YAŞAR YİĞİT SİRYUS TEKNOLOJİ': 'Siryus Teknoloji',
  'Hamide GÜBBÜK Akademi Tropik': 'Akademi Tropik', 'Aytuğ Boyacı Platobilgi': 'Platobilgi', 'ÖZGÜR ENTEGRASYON': 'Özgür Entegrasyon', 'Taksimatik Abdullah Beyaz Hüseyin Beyaz Kollektif Şirketi': 'Taksimatik', 'Netmera Kaan Bingöl Ahmet Başaran Kollektif Şirketi': 'Netmera',
  'LÜTFULLAH SESKİR LUMENCIUM': 'Lumencium',
  'Sözüm Doğan': 'Futerodesign', 'ABDURRAHMAN TEKİR': 'Applobby', 'Seyid Fehmi DİLTEMİZ / SFD Mühendislik': 'SFD Mühendislik', 'İsmail AYAZ A-Yazılım Danışmanlık': 'A-Yazılım Danışmanlık', 'Erdem Kaya Patent ve Danışmanlık A.Ş.': 'Erdem Kaya Patent ve Danışmanlık A.Ş.',
  'PWR TEK Mehmet Uzun ve Ortakları Kollektif Şirketi': 'PWR TEK', Kolektif360: 'Kolektif360', 'KOLEKTİF HOUSE': 'Kolektif House',
};
// A person alone, with a first name that is a word of its own too, and lines a park wrote to try its form.
const NOT_A_FIRM = new Set(['Erdim Sertoğlu', 'Gökay Gök', 'Arslan Ünal', 'Şakir Çataltepe', 'Metehan Danışman', 'Deneme Test', 'Test için', 'Konsorsiyum', 'İlker Gürbüz Adi Ortaklığı', 'TÜDEP TEKNİK ÜRETİM VE İHRACATI DESTEKLEME DERNEĞİ'].map(bare));
const BRANDS = new Map(Object.entries(BRAND).map(([k, v]) => [bare(k), v]));
// "ADA KAYA (Lumora)": the brand of somebody listed under their own name, unless it is
// only that name again ("akaya").
function ownBrand(legal) {
  const [, person, brand] = legal.match(/^(.*?)\s*\(([^()]{5,})\)$/) || [];
  return brand && !bare(brand).includes(bare(person.split(' ').pop())) ? brand : '';
}
function entry(parkId, raw, seenAt) {
  const website = siteOf(raw.site);
  if (NOT_A_FIRM.has(bare(clean(raw.legal)))) return null;
  if (/(^|\s)şah[ıi]s (şirketi|firması)/i.test(clean(raw.legal).replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('tr'))) return null;
  const legal = (BRANDS.get(bare(clean(raw.legal))) || clean(raw.legal)).replace(/(\p{Ll})(Yazılım|Bilişim)/gu, '$1 $2');
  const legalName = (BRANDS.get(bare(clean(raw.legal))) || withoutPeople(legal) || brandOf(legal, website) || ownBrand(legal) || '').replace(/^\(([^()]*)\)$/, '$1');
  if (!legalName || NOT_A_FIRM.has(bare(legalName)) || /^ve ortaklar/i.test(legalName)) return null;
  const short = withoutPeople(raw.short || '');
  const name = short ? readable(withoutForm(short)) : shortName(legalName, website);
  const sector = sectorOf(clean(raw.sector));
  return { name, legalName, sector: sector || sectorFromName(legalName), sectorFrom: sector ? 'park' : 'name', website, founded: raw.founded || null, team: raw.team || null, incubator: Boolean(raw.incubator), parks: [parkId], addedAt: seenAt };
}
// One firm, written in ways no rule would join.
const SAME_FIRM = { mentalup: 'ayasisyazilimvebilisimteknolojileri', mglbilimsel: 'mglnaturalproducts', binfogis: 'bmuhendislikyazilimdonanim', mesebilisimyazilimmekatronikegitim: 'mesebilisimyazilim', jetteknoloji: 'jetborsateknoloji', mehirapp: 'mehirbilisimteknolojileri', onediobilisimmedyatekn: 'onediobilisimyazilimmedyateknoloji', threatmonit: 'threatmon', malwationthreatzone: 'malwation', timereactoryapayzekasistemleri: 'timereactor', artificaxtechnologies: 'artificaxbilisim', gisoft: 'baldembilisim', snibilisimteknolojileri: 'snibilisimteknoloji', archtechnology: 'archteknoloji', prientesoftwareyazilim: 'priente', kftbilisim: 'kftbilisimsistemleri', i2ibilisimdanismanlikteknolojihizmetlerivepazarlama: 'i2i', tusas: 'tusasturkhavacilikveuzay', tusasturkhavacilikuzay: 'tusasturkhavacilikveuzay', turkhavacilikveuzay: 'tusasturkhavacilikveuzay', tai: 'tusasturkhavacilikveuzay', obssbilisimbilgisayarhizmetleridan: 'obss', intertechbilgiislemvepazarlama: 'intertech', asartechrddesignengineering: 'asartechargetasarimmuhendislik', sahaistanbuldefenceaviationandspacecluster: 'sahaistanbul', sisordteknoloji: 'sisord', zylicontech: 'zylicon', bilgeadamyazilimveteknoloji: 'bgtsteknolojiveyazilim',
  zenithfpv: 'zenithteknikenerji', tei: 'tusasmotorsanayiiastubitakmamteknolojiserbestbolgesi', krontech: 'kron', kronteknoloji: 'kron',
  // One firm under its brand and under its legal name, on one website.
  startupfonkitlefonlama: 'startupfonkitlefonlamaplatformu', istanbulcekirdek: 'istanbulcekirdekarastirmagelistirmeveyazilimdanismanlik', smartalpha: 'smartalfateknoloji', tdkteknoloji: 'tasitdinamigikontrolteknolojileri', inofatechnology: 'inofateknoloji', maroteknoloji: 'marouluslararasibilgiteknolojileridanismanlikgelistirmedestekhizmetleri', drampaai: 'drampagorseliletisim', resimlifilimanimasyonstudyosu: 'resimlifilimproduksiyon', gmteknoloji: 'gmargebilisimdanismanlikreklamcilik', anova: 'anovaargeteknolojileri',
  // Found by eye on 24 December 2026: the same rare name, or the same website, in two parks.
  mitronaelektronikveyazilimteknolojileri: 'mitrona', siyesoyazilimteknolojileri: 'siyeso', efilliyazilim: 'efilli', daysoftbilisimmuhendislikelektronik: 'daysoft', daysoftmuhendislikveteknoloji: 'daysoft',
  apolloiotyazilim: 'apolloiot', apolloiotyazilimveenerjiteknolojileri: 'apolloiot', bistratejikyazilim: 'bistratejik', bilsatekyazilimveteknoloji: 'bilsatek', ctechbilisimteknolojileri: 'ctech',
  crealabteknolojimuhendislikhizmetleri: 'crealab', damalinkbilisimdanismanlik: 'damalinkbilisim', definexdanismanlik: 'definex', digitallencybilisimhizmetleri: 'digitallency', dnextteknoloji: 'dnext',
  enocabilgiteknolojivedanismanlik: 'enoca', enocabilgiteknolojilerivedanismanlik: 'enoca', enocabilgiteknolojilerivedan: 'enoca', ibtechuluslararasibilisimveiletisimteknargedandestek: 'ibtech',
  ibtechuluslararasibilisimveiletisimteknolojileriarastirmagelistirmedanismanlikdestek: 'ibtech', manusyazilimmakinaelektronikdanismanlikmuhendislik: 'manus', manusyazilimmakinaelektronikdanmuh: 'manus',
  memsiscevreteknolojileriarastirmavegelistirme: 'memsis', memsiscevreteknolojileriarge: 'memsis', mobileitmteknolojihizmetleri: 'mobileitm', niceyebilisimteknolojileridanorganizasyon: 'niceyebilisim',
  retechfinfinansalcozumlerbilisim: 'retechfinfinansalcozumler', roofstacksyazilim: 'roofstacks', scimindteknolojiyazilimegitimvedanismanlik: 'scimindteknoloji', sfaargeveozelsaglikhiz: 'sfaarge',
  sfaargeveozelsaglikhizmetleri: 'sfaarge', smartiksyazilim: 'smartiks', tringleteknolojiyazilimvedanismanlik: 'tringle', veribelyaz: 'veribelyazilim', veriusteknoloji: 'verius', vollyazilimdan: 'voll',
  vollyazilimegitimvedanismanlikhizmetleri: 'voll', nuevoyazilimcozumleri: 'nuevo', aceacademyteknoloji: 'aceacademy', turkiyepetrolrafineleri: 'tupras', tekromteknoloji: 'tsoft',
  bosphorusendustriyelyazilimcozumleri: 'bosphorusiss', bosphorusissyazilimcozumleri: 'bosphorusiss', kibdijitalsaglikteknolojileri: 'kendineiyibak', bmtechbilisimteknolojileri: 'bmtech',
  nutracorescienceargedanismanlik: 'nutracorescience', ponsteknoloji: 'pons', ozneyazilimteknolojilerisaglikveegitimhizmetleri: 'ozneyazilim', pathinternetcozumhizmetleri: 'path', techstudioargevetasarim: 'techstudio',
  // Teknopark İstanbul in Turkish and in English.
  dasalaerospacetechnologies: 'dasalhavacilikteknolojileri', taacaerospacetechnologies: 'taachavacilikteknolojileri', egaelektronikguvenlikaltyapisi: 'ega', asistbilgiteknolojileri: 'asist', obssteknoloji: 'obss', idenfit: 'globmeidenfit',
  seftgemiinsaat: 'seftmuhendislik', turkishjapaneseuniversityofscienceandtechnology: 'turkjaponbilimveteknolojiuniversitesi', fevturkiye: 'fevtrotomotivveenerjiarastirmavemuhendislik', altinay: 'altinaysavunmateknolojileri', anayurttechnology: 'anayurtsavunmaveteknoloji', anayurtteknoloji: 'anayurtsavunmaveteknoloji',
  avitekavionictechnologyindtrade: 'avitekaviyonikteknoloji', legnamedicaltechnologies: 'legnamedikalteknolojileri', pavelsisavionictechnologyproductiontrade: 'pavelsisaviyonikteknolojiuretim', sahaistanbulsavunmahavacilikveuzaykumelenmesi: 'sahaistanbul', gelecekmuhendislik: 'gelecekyazilimmuhendislikmedvearasge',
  mesebilisimyazilimmekatronikegitim: 'mesebilisimyazilim', waytogoyazilimvedanismanlikhizmetleri: 'waytogo',
  // A startup's product or short name, and the firm on the park's list (25 December 2026).
  helios: 'heliosbilimveteknoloji', holocrow: 'ayvosbilgiteknolojileriyazilimotomasyonsistemleri', smartmessage: 'odciscozumleri', atiknakit: 'atiknakitgeridonusum',
  // The website of one is the name of the other (a second look the same day).
  ankageo: 'ankacografibilgiteknolojileri', argeonteknolojidanismanlikmakina: 'argeonteknolojimuhendislikhizm', ortanaelektronik: 'ortana', hesapkurduteknoloji: 'bhlturkeyteknoloji',
  indisolbilisimveteknolojihizmetleri: 'oyakdijitalbilisimveteknoloji', d1tech: 'd1bilgisayaryazilimyonetimdanismanlikhizmetleri', d1bilgisayaryazilimyonvedanshizm: 'd1bilgisayaryazilimyonetimdanismanlikhizmetleri', efsoralabs: 'efsorateknoloji',
  viseurai: 'viseuraisaglikveyapayzekateknolojileri', kuika: 'kuikayazilim', itserv: 'itservisteknolojihizmetleriveyazilim', fintiyateknoloji: 'fintiyatechnology',
  ithinkayazilim: 'ithinkabilisimyazilimdanismanlikhizmetleri', sesasisbilgiteknolojileriyazilimegitimdanismanlikenerjiinsaattaahhutithalatihrac: 'sesasisbilgiteknolojileriyazilimegitimdanismanlikenerjiinsaattaahhut', atabioteknolojileriilac: 'atabioteknolojigidailackozmetik', intechnerobotikteknolojileri: 'intechne',
  tanbilgiteknolojileriyaz: 'tanbilgiteknolojileriyazilim',
  // The same park has the firm twice, once under a short name (25 December 2026).
  callcenterressourcesdanismanlik: 'callcenterresourcesdan', etenarge: 'etenarastirmagelistirmemuhendislikmimarlikinsaatbilgisayar', sptr: 'sptrverianalizi',
  // Biruni writes the app's name, the others the company's.
  midasfinansalteknolojiler: 'midas',
  // Ledd’s own site is the one Kütahya gives for its company.
  metanodyazilimbilisim: 'ledd',
  // One park, one website or one rare name, found twice (29 December 2026).
  feyneweb: 'feyneyazilim', tragen: 'trakyagenetik', rastteknoloji: 'rastargeyazilimmuhendislikdanismanlik', httpwwwmynetcom: 'mynetinternetteknoloji' };
const longKey = (c) => { const k = bare(withoutForm(c.legalName)); return SAME_FIRM[k] || (/^softtechyazilimteknolojileri/.test(k) ? 'softtechyazilimteknolojileri' : k); };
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
  // One park writes the registered name, another just "Milsoft". A short word ("Orka")
  // is the name of more than one firm.
  const brandOnly = (c) => longKey(c) === bare(c.name);
  const sameBrand = (e) => (bare(e.name).length > 5 ? byName.get(bare(e.name)) || [] : []).find((c) => brandOnly(c) !== brandOnly(e));
  const find = (e, apart) => byLong.get(longKey(e)) || sameBrand(e) || (byDomain.get(domainOf(e.website)) || []).find((c) => firstWord(c) === firstWord(e) && !(apart && c.parks.some((p) => e.parks.includes(p))));
  // `e` turned out to be `c`: its spelling and its website lead there too from now on.
  const alias = (e, c) => {
    if (!byLong.has(longKey(e))) byLong.set(longKey(e), c);
    const d = domainOf(e.website);
    if (d && !(byDomain.get(d) || []).includes(c)) byDomain.set(d, [...(byDomain.get(d) || []), c]);
  };
  return { add, find, alias };
}
function merge(a, b) {
  if (!a.website && b.website && b.name && bare(a.name).startsWith(bare(b.name))) a.name = b.name; // its website shortened it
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
    if (same) { merge(same, e); seen.alias(e, same); continue; }
    const c = { ...e };
    out.push(c);
    seen.add(c);
  }
  return out;
}

// Two firms of one group come out as the same short name: those keep the longer one,
// "Drampa Görsel" beside "Drampa AI".
// The rules for names above are for Turkish. A list in English is taken as it is.
function entryAbroad(parkId, raw, seenAt) {
  const legalName = clean(raw.legal);
  return legalName ? { name: shortEnglish(legalName), legalName, sector: raw.sector || '', sectorFrom: raw.sector ? 'park' : 'name', website: siteOf(raw.site), founded: null, team: null, incubator: Boolean(raw.incubator), ...(raw.startup ? { startup: true } : {}), ...(raw.corporate ? { corporate: true } : {}), parks: [parkId], addedAt: seenAt } : null;
}
// The same name in two countries is two companies.
const bySide = (list, make) => {
  const [here, there] = [list.filter((c) => !abroad(c)), list.filter(abroad)].map(make);
  return { find: (c) => (abroad(c) ? there : here).find(c) };
};
function apart(list) {
  const same = new Map();
  for (const c of list) same.set(bare(c.name), [...(same.get(bare(c.name)) || []), c]);
  for (const group of same.values()) if (group.length > 1) for (const c of group) c.name = shortName(c.legalName);
  return list;
}

const YOUNG_YEARS = 6;
// A firm of 1992 that sits in the incubator is not young; without a year the incubator counts.
const isYoung = (c, now) => (c.founded ? c.founded >= new Date(now).getUTCFullYear() - YOUNG_YEARS : c.incubator || Boolean(c.startup));

// A park that cannot be read keeps what it had; a company that left its park
// stays in the file with the day it was gone.
async function updateTechnoparks({ rootDir, companies = [], now = new Date(), fetchFn = fetchWithTimeout, wait = 1000, parks = PARKS, force = false, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'technoparks.json');
  const before = readJson(file, { parks: [], companies: [] });
  // Lines written before a rule for sole traders was here lose the person's name too.
  before.companies = before.companies.map((c) => {
    const legalName = BRANDS.get(bare(c.legalName)) || withoutPeople(c.legalName) || brandOf(c.legalName, c.website);
    return legalName && legalName !== c.legalName ? { ...c, legalName, name: shortName(legalName, c.website) } : c;
  });
  // What we found out ourselves is not the park's word: completeTechnoparks adds it again.
  before.companies = before.companies.map(({ websiteFrom, foundedFrom, ...c }) => ({ ...c, ...(websiteFrom ? { website: '' } : {}), ...(foundedFrom ? { founded: null } : {}) }));
  const today = day(now);
  const readAt = new Map(before.parks.map((p) => [p.id, p.readAt || before.checkedAt]));
  const fresh = (id) => !force && readAt.get(id) && Date.parse(today) - Date.parse(readAt.get(id)) < DAYS * 86400000;
  if (parks.every((p) => p.partial || fresh(p.id))) return before;
  if (fetchFn === fetchWithTimeout) addMissingLink();
  const old = new Map(before.companies.map((c) => [c.id, c]));
  const earlier = bySide(before.companies.filter((c) => !c.mergedInto), finder);
  const pause = (url) => new Promise((r) => setTimeout(r, /technoscope/.test(url) ? wait * 3 : /cummingsresearchpark|researchparkfau/.test(url) ? wait * 10 : wait)); // a small server; what a robots.txt asks for
  const get = async (url, form) => {
    const res = await fetchFn(url, form ? { method: 'POST', body: typeof form === 'string' ? form : new URLSearchParams(form), headers: typeof form === 'string' ? { ...HEADERS, 'content-type': 'application/json' } : HEADERS } : { headers: HEADERS });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${new URL(url).pathname}`);
    const text = await res.text();
    await pause(url);
    return text;
  };

  const kept = new Set(), failed = [];
  const persons = new Map(); // park -> firms listed under nothing but a person's name: counted, never named
  const read = await Promise.all(parks.map(async (park) => {
    if (park.partial) return []; // no list to read: addFound knows its companies
    // Without the firms that the park's own list never had: a park that fails today would
    // turn them into its own, and the next good read would call them gone.
    const had = before.companies.filter((c) => c.parks.includes(park.id) && !c.mergedInto && !c.leftAt && !(c.foundAt || []).some((x) => x.park === park.id));
    const asBefore = () => {
      kept.add(park.id);
      persons.set(park.id, (before.parks.find((p) => p.id === park.id) || {}).persons);
      return had.map((c) => ({ ...c, parks: [park.id] }));
    };
    if (fresh(park.id)) return asBefore();
    try {
      const list = (await park.read(get)).filter((c) => clean(c.legal));
      if (list.length < Math.max(5, had.length / 2)) throw new Error(`only ${list.length} companies, ${had.length} before`);
      const entries = [];
      let left = DETAILS;
      for (const raw of list) {
        const foreign = abroad({ parks: [park.id] });
        const e = (foreign ? entryAbroad : entry)(park.id, raw, today);
        if (!e && !foreign && !NOT_A_FIRM.has(bare(clean(raw.legal)))) persons.set(park.id, (persons.get(park.id) || 0) + 1);
        if (!e) {
          // Still there under the owner's name, while we know what the company is called.
          const own = (clean(raw.legal).match(/\(([^()]+)\)$/) || [])[1];
          const known = !foreign && had.find((c) => c.id === `tp-${slugify(clean(raw.legal))}` || (own && c.legalName === own));
          if (known) entries.push({ ...known, parks: [park.id] });
          continue;
        }
        const known = earlier.find(e);
        if (park.detail && known) merge(e, { ...known, parks: [], incubator: false });
        // The website we know from before shortens the name as it did then.
        if (known && !raw.short && !foreign) e.name = shortName(e.legalName, e.website || known.website);
        // One page a company, once: new ones, and those another park gave no website for.
        if (park.detail && (!known || (!known.website && !known.parks.includes(park.id))) && left-- > 0) {
          const more = await get(park.page(raw), park.form && park.form(raw)).then(park.detail).catch(() => ({}));
          Object.assign(e, { website: e.website || siteOf(more.site), founded: e.founded || more.founded || null, team: e.team || more.team || null });
          if (!raw.short && !foreign) e.name = shortName(e.legalName, e.website); // now that the website is known
          const field = sectorOf(clean(more.sector));
          if (field) Object.assign(e, { sector: field, sectorFrom: 'park' });
        }
        entries.push(e);
      }
      readAt.set(park.id, today);
      return entries;
    } catch (err) {
      log(`::warning::${park.name} was not updated: ${err.message}`);
      failed.push(park.id);
      return asBefore();
    }
  }));
  if (kept.size === parks.length) return before;

  const byDomain = new Map();
  for (const c of companies) { const d = domainOf(c.website); if (d && !SHARED_HOSTS.has(d) && !byDomain.has(d)) byDomain.set(d, c.id); }
  const taken = new Set();
  const found = read.flat();
  const list = [...apart(together(found.filter((e) => !abroad(e)))), ...together(found.filter(abroad))].map((e) => {
    let was = earlier.find(e);
    if (was && taken.has(was.id)) was = null;
    let id = was ? was.id : `tp-${slugify(e.name) || slugify(domainOf(e.website))}`;
    if (!was) for (let n = 2; taken.has(id) || old.has(id); n++) id = `${id.replace(/-\d+$/, '')}-${n}`;
    taken.add(id);
    const companyId = byDomain.get(domainOf(e.website)) || '';
    // The same letters: how the company itself writes them (AirTies) was found out before.
    const out = { id, name: was && bare(was.name) === bare(e.name) && !/\p{Lu}{5}/u.test(was.name) ? was.name : e.name, legalName: e.legalName, parks: e.parks, sector: e.sector, sectorFrom: e.sector ? e.sectorFrom : '', website: e.website || (was && was.website) || '', founded: e.founded || (was && was.founded) || null, team: e.team || (was && was.team) || null, incubator: e.incubator, ...(e.startup ? { startup: true } : {}), ...(e.corporate ? { corporate: true } : {}), young: false, companyId, addedAt: (was && was.addedAt) || today };
    out.young = Boolean(isYoung(out, now));
    return out;
  });
  // Not gone: two lines that turned out to be one firm. The old id says where it is now.
  const now1 = bySide(list, finder);
  const gone = before.companies.filter((c) => !taken.has(c.id)).map((c) => {
    const same = now1.find(c);
    const into = c.mergedInto || (same && c.parks.every((p) => same.parks.includes(p)) && same.id);
    if (into) { const { leftAt, ...rest } = c; return { ...rest, mergedInto: into }; }
    // Not from a park's list, so its absence there says nothing. A second park that did
    // list it, and no longer does, comes off.
    if (c.foundAt && c.foundAt.length) return { ...c, parks: c.parks.filter((p) => kept.has(p) || !parks.some((x) => x.id === p) || c.foundAt.some((x) => x.park === p)) };
    return { ...c, leftAt: c.leftAt || today };
  });
  const out = {
    checkedAt: today,
    parks: parks.map((p) => ({ id: p.id, name: p.name, city: p.city, ...(p.region ? { region: p.region } : {}), country: p.country || 'Turkey', url: p.url, ...(p.partial ? { partial: true } : { readAt: readAt.get(p.id) || '' }), companies: list.filter((c) => c.parks.includes(p.id)).length, ...(persons.get(p.id) ? { persons: persons.get(p.id) } : {}) })),
    companies: [...list, ...gone].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  };
  saveTechnoparks(rootDir, out);
  log(`   Technoparks: ${list.length.toLocaleString()} companies in ${parks.length} parks, ${list.filter((c) => c.young).length} young ones, ${list.filter((c) => c.companyId).length} also in a portfolio here; ${parks.filter((p) => !p.partial && !kept.has(p.id)).length} parks read now${failed.length ? `, not opened: ${failed.join(', ')}` : ''}.`);
  return out;
}

// For src/websites.js: the same kind of record as a startup, so that the nightly
// check opens these websites too.
const KIND = /^(yazilim|teknoloji|bilisim|bilgi|muhendislik|arge|danismanlik|sistem|elektronik|bilgisayar|otomasyon|enerji|saglik|savunma|makin|medya|oyun|dijital|digital|biyo)/;
const coreOf = (c) => { const [a, b] = plain(c.name).split(/[^a-z0-9]+/).filter(Boolean); return a && !KIND.test(a) && (!b || KIND.test(b)) ? a : ''; };
const asSites = (data) => data.companies.filter((c) => c.website && !c.mergedInto).map((c) => ({ id: c.id, name: c.name, core: coreOf(c), website: c.website, description: '', country: abroad(c) || 'Turkey', atPark: true, noLine: !c.description && !abroad(c), social: {} }));

// Websites the parks don't give, found by the name and proven on the page
// (src/find-sites.js). A park's own answer comes before those, but not before a website
// read by hand: that one is there because the park's link is broken or old.
function withFound(data, found) {
  for (const c of data.companies) {
    const hit = found[c.id];
    if (c.websiteFrom && !(hit && hit.url)) { c.website = ''; delete c.websiteFrom; } // taken back, or given below
    // Its own website as somebody else gives it who writes about this company (`site` in
    // src/data/technopark-texts.json, with that page in `src`).
    const read = /^https?:/.test((TEXTS[c.id] || {}).site || '') && TEXTS[c.id].site;
    const url = read || (hit && hit.url);
    if (hit && hit.was && c.website && domainOf(c.website) === hit.was && !c.mergedInto) c.website = ''; // the park's link is dead: below, where it is now
    if (read && c.website && !c.mergedInto) Object.assign(c, { website: read, websiteFrom: 'search' });
    else if (!c.website && url && !c.mergedInto) {
      const short = shortName(c.legalName, url);
      // Shorter, never another one: a park may list the brand, "Finagotech", beside the registered name.
      Object.assign(c, { website: url, websiteFrom: 'search', ...(!abroad(c) && bare(c.name).startsWith(bare(short)) ? { name: short } : {}) });
    }
  }
  return data;
}

// Two lines that a rule now knows to be one firm: joined at once, not at the next
// park read. The old id stays and says where the company is now.
const onlyBrand = (c) => withoutForm(c.legalName) === clean(c.legalName);
const listedWith = (x, website, park) => { const d = domainOf(website); return Boolean(d) && !SHARED_HOSTS.has(d) && !x.leftAt && !abroad(x) && x.parks.includes(park) && !(x.foundAt || []).some((f) => f.park === park) && domainOf(x.website) === d; };
function joinSame(data) {
  const active = data.companies.filter((c) => !c.mergedInto && !c.leftAt);
  const same = new Map();
  for (const c of active) if (!abroad(c)) same.set(longKey(c), [...(same.get(longKey(c)) || []), c]);
  for (const [key, group] of same) {
    if (group.length < 2) continue;
    const own = (c) => (bare(withoutForm(c.legalName)) === key ? 1 : 0);
    const [main, ...rest] = group.sort((a, b) => (b.website && !b.websiteFrom ? 1 : 0) - (a.website && !a.websiteFrom ? 1 : 0) || b.parks.length - a.parks.length || own(b) - own(a));
    for (const c of rest) {
      merge(main, c.websiteFrom ? { ...c, website: '' } : c);
      c.mergedInto = main.id;
      for (const old of data.companies) if (old.mergedInto === c.id) old.mergedInto = main.id;
    }
  }
  // "Enocta" from its own website, and the park's "AVEZ ELEKTRONİK ... A.Ş." with that website.
  for (const c of active) {
    if (c.mergedInto || !c.foundAt || !onlyBrand(c) || !c.foundAt.every((x) => x.by === 'site') || !c.parks.every((p) => c.foundAt.some((x) => x.park === p))) continue;
    const main = active.find((x) => !x.mergedInto && listedWith(x, c.website, c.parks[0]));
    if (!main) continue;
    const { legalName } = main;
    Object.assign(merge(main, c), { legalName }); // the park has the registered name
    c.mergedInto = main.id;
    for (const old of data.companies) if (old.mergedInto === c.id) old.mergedInto = main.id;
  }
  for (const p of data.parks) p.companies = data.companies.filter((c) => !c.mergedInto && !c.leftAt && c.parks.includes(p.id)).length;
  return data;
}

// Companies missing from the list of their park (src/park-found.js), with the page that
// says where they sit in `foundAt`. A park that lists the company itself needs none.
// "Uyumsoft" and "Uyumsoft Bilgi Sistemleri" in one park are one company: the name without its trade words.
const TRADE = /\b(yazilim\w*|teknoloji\w*|bilisim|bilgi|sistem\w*|kurumsal|muhendislik|elektronik|otomasyon|danismanlik|cozum\w*|hizmet\w*|technolog\w*|software|engineering|systems?)\b/g;
const tradeless = (name) => bare(plain(name).replace(/[^a-z0-9]+/g, ' ').replace(TRADE, ' '));

function addFound(data, firms) {
  for (const p of PARKS) if (p.partial && !data.parks.some((x) => x.id === p.id)) data.parks.push({ id: p.id, name: p.name, city: p.city, country: 'Turkey', url: p.url, partial: true, companies: 0 });
  const known = new Set(data.parks.map((p) => p.id));
  const ids = new Set(data.companies.map((c) => c.id));
  const home = data.companies.filter((c) => !c.mergedInto && !abroad(c));
  const active = finder(home.filter((c) => !c.leftAt)), gone = finder(home.filter((c) => c.leftAt));
  for (const f of firms) {
    const e = known.has(f.park) && entry(f.park, { legal: f.legal, site: f.site }, f.proof.seen);
    if (!e || !e.name || e.name.length < 2) continue;
    // "Mitrona Elektronik ve Yazılım", where the park itself lists "Mitrona".
    const brand = bare(e.name.split(' ')[0]);
    const core = tradeless(e.name);
    const here = (test) => home.find((x) => !x.leftAt && x.parks.includes(f.park) && test(x.name));
    let c = active.find(e) || (brand.length > 4 && here((n) => bare(n) === brand)) || (core.length > 2 && here((n) => tradeless(n) === core))
      || (f.proof.by === 'site' && onlyBrand(e) && home.find((x) => listedWith(x, e.website, f.park)));
    if (!c) {
      const left = gone.find(e);
      const moved = left && !left.parks.includes(f.park) && f.proof.seen === left.leftAt; // left one park, found in another the same day
      if (left && !moved && !(f.proof.seen > left.leftAt)) continue; // its park took it off the list later
      if (left) { delete left.leftAt; left.parks = []; left.foundAt = []; c = left; } else {
        let id = `tp-${slugify(e.name) || slugify(domainOf(e.website))}`;
        for (let n = 2; ids.has(id); n++) id = `${id.replace(/-\d+$/, '')}-${n}`;
        c = { id, name: e.name, legalName: e.legalName, parks: [], sector: e.sector, sectorFrom: e.sector ? e.sectorFrom : '', website: e.website, founded: null, team: null, incubator: false, young: false, companyId: '', addedAt: data.checkedAt, foundAt: [] };
        ids.add(id);
        data.companies.push(c);
      }
      active.add(c);
    }
    if (!c.website && e.website) c.website = e.website;
    if (f.proof.by === 'incubator') c.incubator = true;
    const at = (c.foundAt || []).findIndex((x) => x.park === f.park);
    if (at >= 0) c.foundAt[at] = f.proof;
    else if (!c.parks.includes(f.park)) { c.parks.push(f.park); c.foundAt = [...(c.foundAt || []), f.proof]; }
  }
  data.companies.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const p of data.parks) p.companies = data.companies.filter((c) => !c.mergedInto && !c.leftAt && c.parks.includes(p.id)).length;
  data.parks = data.parks.filter((p) => !p.partial || p.companies); // none of its companies known yet: not shown
  return data;
}

// The newest funding round of a company: a round in its country under the same name.
// "Apollo" is not "Apollo IOT", and a short name with a generic word cut off
// ("Turan Teknoloji") could be anybody, so those stay unmatched.
const COMMON = /\b(yazilim|teknolojileri|teknoloji|bilisim|technologies|technology|software|games?|ai|inc)\b/g;
function matchRounds(companies, rounds) {
  const core = (name) => bare(plain(name).replace(/[^a-z0-9]+/g, ' ').replace(COMMON, ' '));
  const byName = new Map();
  const add = (key, c) => key && byName.set(key, new Set([...(byName.get(key) || []), c]));
  const land = (c) => abroad(c) || 'Turkey';
  const lands = new Set(companies.map(land));
  for (const c of companies) {
    add(`${land(c)}|${bare(c.name)}`, c);
    if (core(c.name).length > 5) add(`${land(c)}|~${core(c.name)}`, c);
  }
  const only = (key) => { const hit = byName.get(key); return hit && hit.size === 1 ? [...hit][0] : null; };
  const out = new Map();
  for (const r of rounds) {
    if (!lands.has(r.country) || !r.date || bare(r.company).length < 4) continue;
    const c = only(`${r.country}|${bare(r.company)}`) || only(`${r.country}|~${core(r.company)}`);
    if (c) out.set(c.id, [...(out.get(c.id) || []), r]);
  }
  for (const list of out.values()) list.sort((a, b) => b.date.localeCompare(a.date));
  return out;
}

// "Rownd Precision" raised, the park says "Rownd": the same website is the same firm.
// Not where two firms of the parks share it (a group), nor a shop window like an app store.
function bySite(companies, rounds, raisers, raised) {
  const homes = new Map();
  for (const c of companies) {
    const own = (TEXTS[c.id] || {}).site; // read by hand; 'other' is a wrong one
    const d = !c.mergedInto && !c.leftAt && own !== 'other' && domainOf(own || c.website);
    if (d && !SHARED_HOSTS.has(d)) homes.set(d, homes.has(d) ? null : c.id);
  }
  const taken = new Set([...raised.values()].flat().map((r) => r.url));
  for (const r of rounds) {
    const id = homes.get(domainOf(r.site || r.website || (raisers[r.companyId] || {}).site));
    if (!id || !r.date || taken.has(r.url)) continue;
    raised.set(id, [...(raised.get(id) || []), r].sort((x, y) => y.date.localeCompare(x.date)));
  }
  return raised;
}

// What a company's home page says about it, without contact details, and nothing
// at all when the page is still the template it was made from.
const EMPTY_PAGE = /\{\{|resm[iîİ] web ?sitesi$|^bluehost\b|\bwordpress [\w ]*theme|yapım aşama|under construction|coming soon|wordpress theme|lorem ipsum|just another wordpress|premium park sayfas|domain has expired|markas[ıi] natro\b|(?:html5?|website|construction|joomla|services?) (?:html )?template|registered by \w*domain|web ?sitesi yenileniyor|welcome to your site|homepage of the website|company example description|^simple landing page|açıklama alanı$|ana sayfa açıklama|-{3,} text area|^privacy policy for|planlı bakım|^.{0,70}ho[şs] ?geldiniz[.!]?$|açıklamalar ve duyurular$|woocommerce theme|avada corporation|kurumsal (?:web )?(?:sitesi|sayfası)\S*$/i;
// A page that says no more than who it is of: "Mirsis Bilgi Teknolojileri", "Anasayfa - Hetabil Yazılım".
const NO_NEWS = new Set('anasayfa ana sayfa home homepage page website web site sitesi sayfasi kurumsal resmi hakkinda hosgeldiniz hos geldiniz welcome to e a ye ya na ne the of'.split(' '));
function saysName(text, c) {
  const own = bare(`${c.legalName} ${c.name}`);
  return !text.split(/[^\p{L}\p{N}]+/u).some((w) => w && !own.includes(bare(w)) && !isForm(w) && !WORKS.has(bare(w)) && !NO_NEWS.has(bare(w)));
}
// "… Book a demo." at the end of a home page's text is for its customers.
const CALL = /([.!?…])\s+(?:[Gg]et [Ss]tarted|[Bb]ook a (?:demo|call)|[Rr]equest a (?:demo|quote)|[Ss]tart your free trial|[Tt]ry (?:it|for) free|[Ss]ign up|[Cc]ontact us|[Ll]earn more|[Cc]lick (?:here|now)|(?:[Ee]xplore|[Dd]iscover)(?! (?:\p{Lu}|a )))(?!\p{L})(?:(?![.!?] ).)*$/u;
// "Read more" and its Turkish twin, left at the end of a teaser.
const MORE = /\s*(?:\.{3}|…)?\s*(?:Read more|Devamını oku|Okumaya devam et)\b.*$/i;
// A text cut in the middle: it ends with the last whole sentence, or says that it goes on.
// "Voice AI for enterprises" has no full stop either, and is whole.
const ENDS = /[.!?…)”"'’]$/;
function whole(text) {
  const t = text.replace(MORE, '').replace(/\s*(?:\[…\]|\[\.{3}\]|\.{3})$/, '…').replace(/\s+[-–—|:]$/, '');
  if (ENDS.test(t) && !t.endsWith('…')) return t;
  const ends = [...t.matchAll(/[\p{Ll}\d)”"]{2}[.!?](?=\s+[\p{Lu}\d“"])/gu)].map((m) => m.index + m[0].length);
  const at = ends.length ? ends[ends.length - 1] : 0;
  if (at >= 40) return t.slice(0, at);
  return t.length >= 350 || /[,;]$/.test(t) ? `${t.slice(0, t.length >= 350 ? t.lastIndexOf(' ') : undefined).replace(/[\s,;:–-]+$/, '')}…` : t;
}
const STREET = /(?:\p{L}+\s+){0,4}(?:Mah(?:allesi|\.)|Cad(?:desi|\.)|Sokak|Sok\.|Bulvarı)(?=\s|,).{0,40}?No\s?[:.]\s?\d.*$/u;
function aboutText(text, id) {
  if (EMPTY_PAGE.test(text || '') && !(TEXTS[id] || {}).was) return '';
  // A street address and a phone number are not what a company does: that sentence goes.
  return String(text || '').replace(STREET, '').replace(/\b0[2-58]\d\d[\s-]*\d{3}[\s-]*(?:\d{2}[\s-]*\d{2}|0[\s-]\d{3})\b/g, '').replace(/\b0 ?[2-58]\d\d \d{3} \d \d{3}\b/g, '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '').replace(/(\+90|\b0)[\s(]*[2-58]\d\d[\s)]*\d{3}[\s-]*\d{2}[\s-]*\d{2}\b/g, '').replace(/\s+/g, ' ').trim().replace(CALL, '$1').trim();
}

// How the company writes its own name: "CORMIND" in the register, "Cormind" on its
// website. Only another spelling of the same letters, never another name.
function spelled(name, texts) {
  const words = name.split(' ').length;
  for (const text of texts) {
    const all = String(text || '').replace(/[™®©]/g, '').split(/[\s,;:|–—()“”"]+/).map((w) => w.replace(/[.'’!?]+$|['’].*$/g, '')).filter(Boolean);
    for (let i = 0; i + words <= all.length; i++) {
      const said = all.slice(i, i + words).join(' ');
      if (bare(said) === bare(name) && !/^\P{L}+$/u.test(all[i + words - 1].replace(/\d/g, 'x')) && said !== said.toLocaleUpperCase('tr') && said !== said.toUpperCase() && !/(^| )\p{Ll}/u.test(said) && !(/[çğışöü]/i.test(name) && !/[çğışöü]/i.test(said))) return said;
    }
  }
  return name;
}

// Read by hand on each company's home page (src/data/technopark-texts.json): a line in
// English for a page in Turkish, the sector it works in, and texts that say nothing
// or are somebody else's. A line counts as long as the page still begins the same way.
const TEXTS = require('./data/technopark-texts.json');
const TR_WORDS = /(?<!\p{L})(ve|ile|için|bir|olarak|yazılım\p{L}*|geliştir\p{L}*|sistemler\p{L}*|çözümler\p{L}*|hizmet\p{L}*|uygulama\p{L}*|üretim\p{L}*|mühendisli\p{L}*|danışmanlı\p{L}*|firması|teknolojiler\p{L}*|sunuyoruz|sunar|tasarım\p{L}*|programı|platformu|şirketi|dijital|daha|yapay|zek[aâ]\p{L}*|merkezi|eğitim\p{L}*)(?!\p{L})/giu;
const EN_WORDS = /\b(the|and|for|of|with|that|from|to|in|on|a|an|is|are|software|company|makes)\b/gi;
// Written in Turkish: more of its small words are Turkish than English.
const inTurkish = (text) => { const tr = (text.match(TR_WORDS) || []).length; return tr > 0 && tr > (text.match(EN_WORDS) || []).length; };
function told(id, about, texts = TEXTS) {
  const note = texts[id];
  // A line of ours for a site that says nothing about itself: only while it says nothing.
  // `src`: who says it instead (a news page, a trade fair, a register); that page is given with it.
  if (note && note.en && !note.was && (!about || note.src)) return { description: note.en, ...(note.src ? { source: note.src } : {}) };
  // Its site does not open today, or says nothing any more: what it said when we read it.
  if (note && note.en && !about && note.site !== 'other') return { description: note.en };
  // The page has new words, in Turkish still: our English line stays until we read it again.
  if (note && note.en && note.was && !note.drop && note.site !== 'other' && !about.startsWith(note.was) && inTurkish(about)) return { description: note.en, ...(note.alone ? {} : { descriptionOriginal: about }) };
  if (!note || !about.startsWith(note.was)) return about ? { description: whole(about) } : {};
  if (note.drop) return note.en ? { description: note.en } : {};
  if (!note.en) return { description: whole(about) };
  // `alone`: the page's own text names a person, so only our line is kept.
  return { description: note.en, ...(note.alone ? {} : { descriptionOriginal: about }) };
}
// What it sells, read by hand on 23 December 2026 from what each company says about
// itself: its own product, services, or part of a large company. One that says too
// little to tell stands under "unclear" and gets no label, like a new one.
const BUSINESS = new Map(Object.entries(require('./data/technopark-business.json')).filter(([k]) => k !== 'unclear').flatMap(([k, ids]) => ids.map((id) => [id, k])));
// Rounds of two years in Turkey per sector of the parks, for the note on a company.
function marketOf(rounds, now) {
  const since = new Date(new Date(now) - 730 * 86400000).toISOString().slice(0, 10), out = {};
  for (const r of oneRoundEach(rounds.filter((x) => x.country === 'Turkey' && x.date >= since && !/debt|grant|ico/i.test(x.stage || '')))) for (const s of new Set((r.sectors || []).map((x) => ROUND_SECTOR[x]).filter(Boolean))) (out[s] ||= []).push(r);
  return Object.fromEntries(Object.entries(out).filter(([, l]) => l.length >= 3).map(([s, l]) => {
    const paid = l.map((r) => r.amountEur).filter(Boolean).sort((a, b) => a - b), k = paid.length;
    return [s, { rounds: l.length, mid: k >= 3 ? Math.round((paid[Math.floor((k - 1) / 2)] + paid[Math.ceil((k - 1) / 2)]) / 2) : 0, latest: l.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4).map((r) => ({ company: r.company, eur: r.amountEur || 0, date: r.date, url: r.url })) }];
  }));
}
// "Software" or nothing from the park, but the funding record says what for.
const ROUND_SECTOR = { Fintech: 'Fintech & Insurance', Healthtech: 'Health & Biotech', Biotech: 'Health & Biotech', Gaming: 'Games & Media', Cleantech: 'Energy & Climate', Energy: 'Energy & Climate', Cybersecurity: 'Cyber Security', 'E-commerce': 'Retail', Edtech: 'Education', Agritech: 'Food & Agriculture', Software: 'Software', AI: 'Software' };
function sectorOfRound(now, c, round) {
  const { sector = c.sector, sectorFrom = c.sectorFrom } = now;
  const hit = round && sectorFrom !== 'website' && (!sector || sector === 'Software') && (round.sectors || []).map((s) => ROUND_SECTOR[s]).find(Boolean);
  return hit && hit !== sector ? { sector: hit, sectorFrom: 'funding' } : {};
}
function sectorToday(c, texts = TEXTS) {
  const read = texts[c.id] && texts[c.id].sector;
  if (read) return { sector: read, sectorFrom: 'website' };
  if (c.sectorFrom === 'name' || !c.sector) { const sector = sectorFromName(c.legalName); return { sector, sectorFrom: sector && 'name' }; }
  const own = c.sector === 'Software' && !c.described && clearField(c.legalName);
  if (own) return { sector: own, sectorFrom: 'name' };
  return c.sector === 'Energy' ? { sector: 'Energy & Climate' } : {};
}

// EU research projects a company takes part in (src/eu.js), newest first: how many,
// what the company itself gets from the EU, and the last one.
function euOf(rows) {
  const by = new Map();
  for (const r of rows) by.set(r.id, [...(by.get(r.id) || []), r]);
  return new Map([...by].map(([id, l]) => {
    const [last] = l, sum = l.reduce((n, r) => n + (r.amountEur || 0), 0), leads = l.filter((r) => r.leads).length;
    return [id, { projects: l.length, ...(leads ? { leads } : {}), ...(sum ? { amountEur: sum } : {}), latest: { title: last.title, project: last.project, programme: last.programme, date: last.date, ...(last.until ? { until: last.until } : {}), url: last.url } }];
  }));
}

// Where each park stands: from src/data/park-places.json, else the centre of its city.
function placeParks(parks, places = PLACES) {
  const index = loadIndex();
  for (const p of parks) {
    const cc = COUNTRY_CODES[p.country || 'Turkey'];
    const city = !places[p.id] && index && resolveCity(index, cc, { city: p.city, admin: p.region || '' });
    const at = places[p.id] || (city && { lat: Math.round(city.lat * 1e4) / 1e4, lng: Math.round(city.lng * 1e4) / 1e4, at: 'city' });
    if (at) Object.assign(p, { lat: at.lat, lng: at.lng, at: at.at });
  }
  return parks;
}

// Not the company of that name that was bought: a wellness app, a maker of banking apps.
const NAMESAKES = ['tp-patika', 'tp-pozitron-yaz-l-m'];

// Who gives a founding year that was read by hand (`foundedSrc`): its own website, an
// association it is a member of, a technopark, or a page about it (press, a profile).
const SAYS = [['association', /(^|\.)(yasad|tubisad|sasad|sahaistanbul)\.org\.tr$/], ['park', /tekno(park|kent|pol)|cyberpark|technoscope|ulutek|bilisimvadisi/]];
function yearFrom(src, website) {
  const host = domainOf(src);
  if (!host || host === domainOf(website)) return 'website';
  return (SAYS.find(([, re]) => re.test(host)) || ['page'])[0];
}

// The company page its own website links, or the one that shows its address in the park.
function linkedinOf(site, c) {
  const url = (site.social && site.social.linkedin) || ((c.foundAt || []).find((x) => x.by === 'linkedin' && /linkedin\.com\/company\//.test(x.url)) || {}).url;
  return url ? { linkedin: url } : {};
}

// Puts on what is known today: the startup here with the same website, how old the
// company is by now, and what its own home page says about it.
function completeTechnoparks(rootDir, companies, websites, rounds = [], found = {}, { past = [], raisers = {}, exits = [] } = {}) {
  const file = path.join(rootDir, 'data', 'technoparks.json');
  const data = readJson(file, null);
  if (!data || !data.companies) return null;
  withFound(joinSame(data), found);
  addFound(data, foundFirms(websites, companies, undefined, found, askAll(raisers)));
  placeParks(data.parks);
  // Also the Turkish rounds before 2024 (data/rounds-past.json).
  const all = [...rounds, ...past.filter((r) => r.country === 'Turkey')], raised = matchRounds(data.companies, all);
  bySite(data.companies, all, raisers, raised);
  // The same company under another name there, compared by hand: `deal` is the round's page.
  for (const c of data.companies) {
    const own = (TEXTS[c.id] || {}).deal, round = own && all.find((r) => r.url === own);
    if (round) raised.set(c.id, all.filter((r) => r.country === round.country && r.company === round.company).sort((a, b) => b.date.localeCompare(a.date)));
  }
  // Who was bought (data/europe-exits.json), by name.
  const left = exits.filter((x) => x.country === 'Turkey' && x.by), sold = bySite(data.companies, left, raisers, matchRounds(data.companies, left));
  for (const id of NAMESAKES) sold.delete(id);
  // The website the funding record gives, where neither the park nor the search has one.
  const backer = (c) => raisers[((raised.get(c.id) || []).find((r) => raisers[r.companyId]) || {}).companyId] || {};
  for (const c of data.companies) if (!c.website && !c.mergedInto && !TEXTS[c.id]?.site && backer(c).site) Object.assign(c, { website: backer(c).site, websiteFrom: 'search' });
  const byDomain = new Map();
  for (const c of companies) { const d = domainOf(c.website); if (d && !SHARED_HOSTS.has(d) && !byDomain.has(d)) byDomain.set(d, c); }
  const sites = asSites(data);
  applyWebsites(sites, websites);
  const said = new Map(sites.map((c) => [c.id, c]));
  const byId = new Map(companies.map((c) => [c.id, c]));
  data.market = marketOf(rounds, data.checkedAt);
  const projects = euOf(readJson(path.join(rootDir, 'data', '_state', 'park-eu.json'), []));
  const patents = patentsOf(readJson(path.join(rootDir, 'data', '_state', 'park-patents.json'), {}));
  data.companies = data.companies.map(({ description, descriptionOriginal, source, linkedin, twitter, contactEmail, websiteStatus, kind, business, raised: _, exit: ___, eu, patents: __, ...c }) => {
    const [last] = raised.get(c.id) || [];
    // The park's link leads to somebody else by now (`site: "other"`): nothing from there.
    const gone = (TEXTS[c.id] || {}).site === 'other';
    if (gone) c.website = '';
    const s = (!gone && said.get(c.id)) || {};
    // The year its own site gives, where the park gives none.
    if (c.foundedFrom) { c.founded = null; delete c.foundedFrom; }
    // Read by hand: the year it gives in its own words, or 0 for a year that is another body's.
    const read = (TEXTS[c.id] || {}).founded;
    const f = read || (read !== 0 && !['parked', 'moved'].includes(s.websiteStatus) && (websites[domainOf(c.website)] || {}).f);
    // A park gives the year of the company in the register; the firm may say it is older than that.
    if (f && (!c.founded || f < c.founded - 1 || (read && f !== c.founded))) Object.assign(c, { founded: f, foundedFrom: read ? yearFrom((TEXTS[c.id] || {}).foundedSrc, c.website) : 'website' });
    // `same`: the startup here it is, where only one of the two gives a website.
    const twin = byId.get((TEXTS[c.id] || {}).same) || byDomain.get(domainOf(c.website));
    if (twin && !c.website && twin.website) Object.assign(c, { website: twin.website, websiteFrom: 'search' });
    const text = aboutText((twin && twin.description) || s.description, c.id);
    const about = (text.length < 90 && !(TEXTS[c.id] || {}).was && saysName(text, c) ? '' : text) || ((TEXTS[c.id] || {}).en || gone ? '' : backer(c).about || '');
    return {
      ...c,
      // Known by another name than the registered one: "Param", not "Turk Elektronik".
      name: (TEXTS[c.id] || {}).name || (abroad(c) && c.name) || spelled(shout(withoutForm(c.legalName)) ? c.name.split(' ').map((w) => (KNOWN.has(bare(w)) && w === w.toUpperCase() ? KNOWN.get(bare(w)) : latin(w))).join(' ') : c.name, [twin && twin.name, s.description, last && last.company]),
      // A university, an association, a café: in the park's list, but no company to back.
      ...((TEXTS[c.id] || {}).kind ? { kind: TEXTS[c.id].kind } : {}),
      ...(BUSINESS.has(c.id) ? { business: BUSINESS.get(c.id) } : {}),
      companyId: twin ? twin.id : '',
      young: Boolean(isYoung(c, data.checkedAt)),
      ...(abroad(c) && !(TEXTS[c.id] || {}).sector ? {} : sectorToday({ ...c, described: Boolean(about) })),
      ...sectorOfRound(abroad(c) ? {} : sectorToday({ ...c, described: Boolean(about) }), c, last),
      ...told(c.id, about),
      ...(last ? { raised: { date: last.date, amountEur: last.amountEur || null, stage: last.stage || '', url: last.url, rounds: raised.get(c.id).length } } : {}),
      ...((([x]) => (x ? { exit: { date: x.date, by: x.by, ...(x.valueEur ? { valueEur: x.valueEur } : {}), url: x.url } } : {}))(sold.get(c.id) || [])),
      ...(projects.has(c.id) ? { eu: projects.get(c.id) } : {}),
      ...(patents.has(c.id) ? { patents: patents.get(c.id) } : {}),
      ...linkedinOf(s, c),
      ...(s.social && s.social.twitter ? { twitter: s.social.twitter } : {}),
      ...(s.contactEmail ? { contactEmail: s.contactEmail } : {}),
      ...(s.websiteStatus && s.websiteStatus !== 'ok' ? { websiteStatus: s.websiteStatus } : {}),
    };
  });
  saveTechnoparks(rootDir, data);
  return data;
}

function saveTechnoparks(rootDir, data) {
  const text = `{"checkedAt":${JSON.stringify(data.checkedAt)},\n"market":${JSON.stringify(data.market || {})},\n"parks":${toLines(data.parks).trim()},\n"companies":${toLines(data.companies).trim()}}\n`;
  fs.writeFileSync(path.join(rootDir, 'data', 'technoparks.json'), text);
}

module.exports = { yearFrom, addFound, placeParks, euOf, marketOf, told, inTurkish, whole, isYoung, sectorOfRound, sectorToday, clearField, aboutText, spelled, matchRounds, bySite, updateTechnoparks, completeTechnoparks, withFound, joinSame, asSites, saveTechnoparks, parse, withMore, shortName, withoutForm, withoutPeople, readable, sectorOf, sectorFromName, siteOf, together, apart, entry, PARKS };
