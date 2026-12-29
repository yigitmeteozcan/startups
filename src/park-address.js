// Which Turkish technopark an address stands in, read from the words around it: "YTÜ
// Davutpaşa Kampüsü Teknopark B2 Blok No: 103" -> ytu. A company's own page is asked
// (src/websites.js): it says where the company sits today, also for one that is missing
// from the park's list. Only the park is kept, never the address.

const plainLetters = (s) => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ');

// Words that make a piece of text a place in a technopark, and the ones an address has.
const PLACE = /tek(?:no|no )?(?:park|kent)|tekno(?:park|kent|pol)|techno ?(?:park|polis|city|kent)|cyber ?(?:park|plaza)|bilisim vadisi|informatics valley|teknoloji gelistirme bolge|technology development zone|\bari ?-? ?[1-9]\b|sosyokent|\b(?:depark|innopark|entertech|budotek|ulutek|marmatek|martek)\b/g;
const ADDRESS = /\b(?:no|kat|blok|block|mah|mahallesi|cad|cadde|caddesi|cd|sok|sk|sokak|sokagi|bulvari|bulvar|blv|bulv|floor|ofis|office|daire|ic kapi|street|st|avenue|boulevard|building|bina|binasi|kampusu|yerleskesi|campus|z-?\d{1,3}|\d{1,2} ?\/ ?[a-z]?\d{1,3}|\d{5})\b/g;

// In this order: the first that fits is the park. The park's own name comes before a
// district or a university that has several parks.
const PARKS = [
  ['itu-1773', /1773/],
  ['bilisim-izmir', /bilisim vadisi.{0,20}izmir|izmir.{0,20}bilisim vadisi/],
  ['bilisim-istanbul', /bilisim vadisi.{0,20}(?:istanbul|umraniye|atasehir)|istanbul bilisim vadisi/],
  ['bilisim-kocaeli', /bilisim vadisi|informatics valley/],
  ['entertech', /entertech|enter tech|(?:avcilar|istanbul universitesi).{0,90}tekno|tekno.{0,60}avcilar/],
  // The register calls Bilkent's zone "Ankara Teknoloji Geliştirme Bölgesi".
  ['bilkent', /cyber ?(?:park|plaza)|(?<!universitesi )ankara teknoloji gelistirme bolge|lodumlu/],
  ['silivri', /(?:kadir has|silivri).{0,60}tekno|tekno.{0,60}silivri/],
  ['budotek', /budotek|dudullu.{0,60}tekno/],
  ['medeniyet', /medeniyet/],
  ['biruni', /biruni/],
  ['zaim', /zaim|sabahattin|\bizu\b/],
  ['teknopol', /teknopol istanbul/],
  ['marmara-uni', /marmara universitesi|marmaratek\b/],
  ['dijital', /dijital ?park/],
  ['ytu', /yildiz (?:teknik|teknopark|tekno|technical)|\bytu\b|y\.t\.u|davutpasa|cifte ?havuzlar|ikitelli/],
  ['ari', /\bari ?-? ?(?:[1-9]\b|tekno)|\bitu\b|i\.t\.u|istanbul teknik|istanbul technical|resitpasa|katar cad|ayazaga|maslak/],
  ['gosb', /gosb|nehrozoglu/],
  ['gtu', /\bgtu\b|gebze teknik|gebze technical/],
  ['marmara', /tubitak|marmatek|martek|marmara tekno/],
  ['kocaeli', /kocaeli univ|yenikoy|basiskele/],
  ['bogazici', /bogazici (?:universitesi |university )?tekno|(?:kandilli|rasathane).{0,60}tekno|tekno.{0,60}(?:kandilli|rasathane)/],
  ['istanbul', /tek(?:no|no )?park istanbul|teknopark ?(?:blv|bul)|istanbul teknopark|technopark istanbul|(?:pendik|kurtkoy).{0,80}tekno|tekno.{0,80}(?:pendik|kurtkoy)/],
  ['odtu', /\bodtu\b|o\.d\.t\.u|orta dogu teknik|\bmetu\b|middle east technical|ihsan dogramaci|280 ?\/? ?g\b/],
  ['hacettepe', /hacettepe|beytepe/],
  ['gazi', /gazi (?:universitesi|teknopark|university)/],
  ['ankara', /ankara universitesi|ankara university/],
  ['teknopark-ankara', /teknopark ankara|ankara teknopark|ivedik/],
  ['ostim', /ostim/],
  ['aso', /\baso\b|temelli|sincan/],
  ['asbu', /asbu|sosyokent/],
  ['izmir', /teknopark izmir|izmir teknopark|\biyte\b|gulbahce/],
  ['depark', /depark|dokuz eylul|tinaztepe/],
  ['bilimpark', /bilimpark/],
  ['ege', /ege (?:universitesi|teknopark|university)|egetek/],
  ['ulutek', /ulutek|uludag/],
  ['bursa', /bursa teknopark|bursa teknik/],
  ['erciyes', /erciyes/],
  ['antalya-osb', /antalya osb/],
  ['antalya', /antalya|akdeniz univ/],
  ['agropark', /agropark/],
  ['mersin', /mersin|technoscope/],
  ['gaosb', /gaziantep osb|gaosb|osb tekno.{0,70}gaziantep|baspinar.{0,60}tekno/],
  ['gaziantep', /gaziantep/],
  ['samsun', /samsun|ondokuz mayis/],
  ['ata', /\bata tekno|erzurum|ataturk universitesi/],
  ['cukurova', /cukurova|balcali/],
  ['pamukkale', /pamukkale|denizli/],
  ['firat', /firat|elazig/],
  ['konya-innopark', /innopark/],
  ['konya', /selcuk univ|konya tekno/],
  ['canakkale', /canakkale/],
  ['atap', /\batap\b|eskisehir|esogu|osmangazi|\betgb\b/],
  ['manisa', /manisa/],
  ['aydin', /\badu\b|aydin/],
  ['malatya', /malatya|inonu univ/],
  ['tokat', /tokat/],
  ['kirikkale', /kirikkale/],
  ['nigde', /nigde/],
  ['bolu', /\bbolu\b/],
  ['zafer', /zafer tekno|afyon/],
  ['tekirdag', /\bnku\b|namik kemal|corlu/],
  ['mugla', /mugla/],
  ['van', /van tekno|yuzuncu yil univ/],
  ['yalova', /yalova/],
  ['karabuk', /karabuk/],
  ['sivas', /sivas|cumhuriyet (?:tekno|univ)/],
  ['giresun', /giresun/],
  ['burdur', /burdur|\bmaku\b/],
  ['kastamonu', /kastamonu/],
  ['maras', /kahramanmaras|maras tekno/],
  ['kutahya', /kutahya|dumlupinar univ/],
  ['duzce', /duzce/],
  ['kapadokya', /kapadokya|nevsehir/],
  ['karaman', /karaman tekno|karaman univ/],
  ['iskenderun', /iskenderun|teknopark iste\b/],
  ['balikesir', /balikesir/],
  ['cankiri', /cankiri|\bcaku\b/],
  ['osmaniye', /osmaniye/],
  ['aksaray', /aksaray (?:tekno|univ)/],
  // Their parks publish no list.
  ['sakarya', /sakarya|esentepe kamp/],
  ['trabzon', /trabzon|karadeniz teknik/],
  ['goller', /goller bolgesi|isparta|suleyman demirel univ/],
  ['bogazici', /bogazici/],
  ['trakya', /trakya|edirne/],
  ['dicle', /dicle (?:univ|tekno)|diyarbakir/],
  ['sanliurfa', /sanliurfa|harran (?:univ|tekno)/],
  ['corum', /hitit (?:univ|tekno)|corum (?:tekno|merkez)/],
  ['zonguldak', /zonguldak|bulent ecevit univ/],
  ['yozgat', /yozgat|bozok (?:univ|tekno)/],
  ['kirklareli', /kirklareli/],
  ['batman', /batman (?:univ|tekno)|tekno.{0,60}\bbatman\b/],
  ['hatay', /hatay (?:tekno|mustafa)|mustafa kemal univ|antakya/],
  ['igdir', /igdir/],
  ['aybu', /yildirim beyazit univ|\baybu tekno/],
];

// The street and number of a park's own buildings, for a page that leaves the word
// "teknopark" out: "Akademi Mah. Gürbulut Sk. No:67". Only streets where the number
// belongs to the park alone.
const STREETS = [
  ['ankara', /cevdet kara\b.{0,40}\b35(?!\d)/],
  ['konya', /gurbulut\b.{0,30}\b67(?!\d)/],
  ['ege', /\b172 ?\/ ?(?:67|14)\b.{0,80}bornova|bornova.{0,80}\b172 ?\/ ?(?:67|14)\b/],
  ['bogazici', /rasathane.{0,70}\b104 ?\/ ?1[23](?!\d)|bebek yolu.{0,25}\b2 ?\/ ?5(?!\d)/],
  ['ytu', /(?:cifte ?havuzlar|eski londra asf).{0,60}\b151(?!\d)/],
  ['pamukkale', /huseyin yilmaz c.{0,25}\b67(?!\d)/],
  ['budotek', /\bdes ?-? ?2\.? ?c(?:ad|d).{0,20}\b8(?!\d)/],
];

// A list of parks (partners, references) is no address: more than two say nothing.
function parksIn(text, { before = 120, after = 110 } = {}) {
  const t = plainLetters(text), out = new Set();
  for (const m of t.matchAll(PLACE)) {
    const near = t.slice(Math.max(0, m.index - before), m.index + m[0].length + after);
    if (new Set(near.match(ADDRESS) || []).size < 2) continue;
    const hit = PARKS.find(([, re]) => re.test(near));
    if (hit) out.add(hit[0]);
  }
  for (const [id, re] of STREETS) if (re.test(t)) out.add(id);
  return out.size > 2 ? [] : [...out];
}

module.exports = { parksIn };
