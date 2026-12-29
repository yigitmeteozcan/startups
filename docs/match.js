"use strict";
// Fund thesis matching, shared by the website, the REST API and the tests.
//
//   parseThesis("Seed-stage fintech in Turkey, no crypto")  -> a thesis + notes
//   match(company, thesis)   -> null, or how well it fits and why
//   toParam / fromParam      -> short, shareable form of a thesis for links
//
// A company is left out only when the data says it does not fit. Where the data
// is silent (many portfolios don't publish stage or team size) it is kept,
// ranked lower, and the gap is shown. Everything runs locally: a thesis typed
// into the website is not sent anywhere.

((root, make) => {
  if (typeof module === "object" && module.exports) module.exports = make();
  else root.ThesisMatch = make();
})(typeof self !== "undefined" ? self : this, () => {
  // Lower case, no accents, dotless i folded: "İstanbul" -> "istanbul".
  const fold = (s) => String(s == null ? "" : s).replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // ── Sectors ────────────────────────────────────────────────────────────────
  // [id, label, how portfolios tag it, how people write it (theses, descriptions)]
  const THEMES = [
    ["ai", "AI & machine learning", /\b(ai|artificial intelligence|machine learning|llms?|nlp|computer vision|generative|agents?|deep learning|reinforcement learning|aiops)\b/, /\b(ai|a\.i\.|artificial intelligence|machine learning|ml|llms?|gen ?ai|generative|computer vision|agentic)\b/],
    ["fintech", "Fintech", /fin ?tech|payment|bank|financ|lending|credit|wealth|investing|asset management/, /\b(fin ?tech|financial (services|technology|infrastructure|software)|payments?|banking|neobanks?|lending|wealth ?tech|embedded finance)\b/],
    ["insurance", "Insurance", /insur/, /\binsur(tech|ance|ers?)\b/],
    ["crypto", "Crypto & web3", /crypto|web3|blockchain|defi\b|nft/, /\b(crypto\w*|web ?3|blockchain|defi|nfts?|tokeni[sz]ation)\b/],
    ["health", "Health & medtech", /health|med ?tech|medical|diagnostic|femtech|wellness|longevity|\bcare\b|telemedicine|oncology/, /\b(health ?(care|tech)?|digital health|med ?tech|medical|clinical|diagnostics?|fem ?tech|mental health|longevity)\b/],
    ["bio", "Biotech & pharma", /\bbio|pharma|therapeutic|drug|life science|genom/, /\b(bio ?tech\w*|biology|synbio|pharma\w*|therapeutics?|drug discovery|life sciences?|genomics?)\b/],
    ["climate", "Climate & energy", /climate|clean ?tech|energy|sustainab|carbon|renewable|solar|batter|circular|\bwater\b|oil and gas/, /\b(climate ?(tech)?|clean ?tech|green ?tech|energy|sustainab\w+|carbon|decarboni[sz]\w+|renewables?|solar|batter(y|ies)|circular economy)\b/],
    ["deeptech", "Deep tech", /deep ?tech|hard ?tech|quantum|photonic|materials|nano|nuclear|fusion/, /\b(deep ?tech|hard ?tech|frontier tech\w*|quantum|photonics|(advanced|new) materials|nanotech\w*|nuclear|fusion)\b/],
    ["devtools", "Developer tools & infrastructure", /developer|dev ?tools|open source|\binfrastructure\b|\bapis?\b|dev ?ops|cloud|data engineering|no-?code|^engineering, product/, /\b(developer (tools?|platforms?|infrastructure)|dev ?tools?|open[- ]source|cloud (infrastructure|native|software)|infrastructure software|software infrastructure|ai infrastructure|dev ?ops|apis?|(no|low)-?code)\b/],
    ["security", "Cybersecurity", /cyber|\bsecurity\b|privacy|identity/, /\b(cyber\w*|cyber security|infosec|security (software|startups|tools?|platforms?)|identity (management|verification))\b/],
    ["saas", "SaaS & B2B software", /saas|enterprise|\bb2b\b|productivity|workflow|\boperations\b|\bsoftware\b|automation/, /\b(saas|b2b|enterprise (software|ai|tech\w*)|business software|vertical software|workflow automation|enterprise)\b/],
    ["commerce", "E-commerce & retail", /e-?commerce|retail|brand|\bd2c\b|\bdtc\b|commerce|shopping/, /\b(e-?commerce|retail ?(tech)?|d2c|dtc|direct[- ]to[- ]consumer|social commerce|consumer brands?)\b/],
    ["consumer", "Consumer", /consumer|\bb2c\b|social(?! impact)|lifestyle|home and personal|dating|family/, /\b(consumer|b2c|social (apps?|networks?))\b/],
    ["marketplace", "Marketplaces", /marketplace/, /\bmarketplaces?\b/],
    ["edtech", "Education", /ed ?tech|education|e-?learning|school/, /\b(ed ?tech|education|e-?learning)\b/],
    ["hr", "HR & future of work", /\bhr\b|hr ?tech|human resources|recruit|talent|future of work|payroll|workforce/, /\b(hr|hr ?tech|human resources|recruit(ing|ment)|future of work|payroll|workforce)\b/],
    ["proptech", "Real estate & construction", /prop ?tech|real estate|construction|housing/, /\b(prop ?tech|real estate|con ?tech|construction|housing|built environment)\b/],
    ["mobility", "Mobility & transport", /mobility|transport|automotive|electric vehicle|autonomous|aviation|drone/, /\b(mobility|transport(ation)?|automotive|evs?|electric vehicles?|autonomous (vehicles?|driving)|aviation|micromobility)\b/],
    ["logistics", "Logistics & supply chain", /logistic|supply chain|freight|shipping|warehous|delivery/, /\b(logistics|supply[- ]chains?|freight|shipping|warehous\w+|last[- ]mile)\b/],
    ["robotics", "Robotics & hardware", /robot|hardware|drone|physical ai|3d print|internet of things|\biot\b|sensor|wearable/, /\b(robot\w*|hardware|drones?|physical ai|3d printing|internet of things|iot|sensors?|wearables?)\b/],
    ["semis", "Semiconductors", /semiconductor|\bchips?\b|silicon|edge comput/, /\b(semiconductors?|semis|chips|chip design|silicon)\b/],
    ["space", "Space", /\bspace\b|satellite|aerospace/, /(?:^|[,;:(/&]|\b(?:and|or|in|into|love|like|back))\s*space(?=\s*(?:$|[,.;:)\n/&]|(?:and|or)\b))|\b(space ?tech|satellites?|aerospace|space (exploration|economy|startups?|companies|infrastructure|industry))\b/],
    ["defence", "Defence & government", /defen[cs]e|dual[- ]use|military|govtech|government|public safety/, /\b(defen[cs]e ?(tech)?|dual[- ]use|military|national security|gov ?tech|public sector)\b/],
    ["food", "Food & beverage", /food|beverage|restaurant|nutrition|protein/, /\b(food ?(tech)?|beverages?|restaurants?|nutrition|alternative proteins?|alt[- ]protein)\b/],
    ["agri", "Agriculture", /agri|ag ?tech|farm|livestock|crop/, /\b(agri\w*|ag ?tech|farm(ing|s|ers)?|livestock)\b/],
    ["gaming", "Gaming & VR", /gaming|\bgames?\b|esports|virtual reality|augmented reality|\b(vr|xr)\b|metaverse/, /\b(gaming|games|game studios?|esports|virtual reality|augmented reality|vr|xr)\b/],
    ["media", "Media & creators", /media|content|creator|entertainment|music|video|publishing|audio ?tech/, /\b(media|creators?|creator economy|entertainment|music|streaming)\b/],
    ["marketing", "Marketing & sales", /marketing|\bsales\b|ad ?tech|advertis|\bcrm\b|customer (success|support|service|experience)/, /\b(marketing|mar ?tech|sales (tech|tools?|software|enablement)|ad ?tech|advertising|crm|customer (success|support|service))\b/],
    ["data", "Data & analytics", /\bdata\b|analytics|business intelligence/, /\b(big data|data (infrastructure|platforms?|analytics|engineering|tools?)|analytics|business intelligence)\b/],
    ["legal", "Legal & compliance", /legal|\blaw\b|compliance|regtech|governance/, /\b(legal ?(tech)?|law ?tech|compliance|reg ?tech)\b/],
    ["travel", "Travel & hospitality", /travel|hospitality|tourism|hotel/, /\b(travel ?(tech)?|hospitality|tourism|hotels?)\b/],
    ["industrial", "Industrial & manufacturing", /industrial|manufactur|factory|mining|chemical|industry 4/, /\b(industrials?|industrial tech\w*|manufacturing|factor(y|ies)|mining|chemicals?|industry 4\.0)\b/],
    ["fashion", "Fashion & beauty", /fashion|beauty|apparel|cosmetic|luxury/, /\b(fashion|beauty|apparel|cosmetics?|luxury)\b/],
    ["sports", "Sports & fitness", /sport|fitness|athlet/, /\b(sports?|sports ?tech|fitness)\b/],
    ["telecom", "Telecom", /telecom|connectivity|\b5g\b/, /\b(telecoms?|telecommunications|connectivity|5g)\b/],
    ["impact", "Social impact", /impact|non-?profit|social good|civic|accessibility/, /\b(social impact|impact (investing|startups?|driven)|impact|non-?profits?)\b/],
  ].map(([id, label, tag, word]) => ({ id, label, tag, word }));
  const THEME = new Map(THEMES.map((t) => [t.id, t]));

  const tagCache = new Map();
  function themesOfTag(tag) {
    if (!tagCache.has(tag)) {
      const t = fold(tag);
      tagCache.set(tag, THEMES.filter((x) => x.tag.test(t)).map((x) => x.id));
    }
    return tagCache.get(tag);
  }
  function themesOf(tags) {
    const out = new Set();
    for (const t of tags || []) for (const id of themesOfTag(t)) out.add(id);
    return out;
  }

  // ── Places ─────────────────────────────────────────────────────────────────
  const list = (s) => s.split(",").map((x) => x.trim());
  const DACH = list("Germany, Austria, Switzerland, Liechtenstein");
  const NORDICS = list("Sweden, Norway, Denmark, Finland, Iceland");
  const BALTICS = list("Estonia, Latvia, Lithuania");
  const BENELUX = list("Netherlands, Belgium, Luxembourg");
  const UKI = list("United Kingdom, Ireland");
  const CEE = [...BALTICS, ...list("Poland, Czechia, Slovakia, Hungary, Romania, Bulgaria, Slovenia, Croatia, Serbia, Ukraine, Moldova, Bosnia and Herzegovina, Montenegro, North Macedonia, Albania, Kosovo, Belarus")];
  const SOUTH = list("Spain, Portugal, Italy, Greece, Malta, Cyprus, Andorra, Monaco, San Marino");
  const EUROPE = [...new Set([...DACH, ...NORDICS, ...BENELUX, ...UKI, ...CEE, ...SOUTH, ...list("France, Turkey, Guernsey, Jersey, Isle of Man, Gibraltar")])];
  const NOT_EU = new Set(list("Switzerland, Liechtenstein, Norway, Iceland, United Kingdom, Serbia, Ukraine, Moldova, Bosnia and Herzegovina, Montenegro, North Macedonia, Albania, Kosovo, Belarus, Andorra, Monaco, San Marino, Turkey, Guernsey, Jersey, Isle of Man, Gibraltar"));
  const GCC = list("United Arab Emirates, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman");
  const NAFRICA = list("Egypt, Morocco, Tunisia, Algeria, Libya, Sudan");
  const SSA = list("Nigeria, Kenya, South Africa, Ghana, Uganda, Tanzania, Rwanda, Ethiopia, Senegal, Ivory Coast, Cameroon, Benin, Togo, Zambia, Zimbabwe, Democratic Republic of the Congo, Mauritius, Botswana, Namibia, Mozambique, Angola, Mali, Burkina Faso, Madagascar, Malawi, Sierra Leone, Somalia, Gabon");
  const SOUTH_ASIA = list("India, Pakistan, Bangladesh, Sri Lanka, Nepal, Bhutan, Maldives, Afghanistan");
  const SEA = list("Singapore, Indonesia, Malaysia, Thailand, Vietnam, Philippines, Cambodia, Myanmar, Laos, Brunei");
  const EAST_ASIA = list("China, Hong Kong, Taiwan, Japan, South Korea, Mongolia, Macau");
  const CENTRAL = list("Kazakhstan, Uzbekistan, Kyrgyzstan, Tajikistan, Turkmenistan, Georgia, Armenia, Azerbaijan");
  const LATAM = list("Mexico, Brazil, Argentina, Colombia, Chile, Peru, Uruguay, Paraguay, Ecuador, Bolivia, Venezuela, Costa Rica, Panama, Guatemala, El Salvador, Honduras, Nicaragua, Dominican Republic, Puerto Rico, Jamaica, Trinidad and Tobago, Bahamas, Barbados, Haiti, Cuba, Cayman Islands, British Virgin Islands");
  const REGIONS = {
    Europe: EUROPE, EU: EUROPE.filter((c) => !NOT_EU.has(c)), DACH, Nordics: NORDICS, Baltics: BALTICS, Benelux: BENELUX, "UK and Ireland": UKI,
    "Central and Eastern Europe": CEE, "Southern Europe": SOUTH,
    "North America": list("United States, Canada, Bermuda"), "Latin America": LATAM,
    MENA: [...GCC, ...NAFRICA, ...list("Israel, Jordan, Lebanon, Iraq, Palestine, Yemen, Syria, Iran, Turkey")], GCC,
    Africa: [...NAFRICA, ...SSA], "Sub-Saharan Africa": SSA,
    Asia: [...SOUTH_ASIA, ...SEA, ...EAST_ASIA, ...CENTRAL], "South Asia": SOUTH_ASIA, "Southeast Asia": SEA, "East Asia": EAST_ASIA, "Central Asia and Caucasus": CENTRAL,
    Oceania: list("Australia, New Zealand, Fiji, Papua New Guinea"),
  };
  const COUNTRIES = [...new Set([...Object.values(REGIONS).flat(), "Russia"])].sort();
  const COUNTRY_SET = new Set(COUNTRIES);
  const isPlace = (p) => Object.hasOwn(REGIONS, p) || COUNTRY_SET.has(p);
  const countriesOf = (places) => new Set((places || []).flatMap((p) => (Object.hasOwn(REGIONS, p) ? REGIONS[p] : [p])));

  // How people write them. Longer names are tried first and then blanked out,
  // so "Latin American" is never read as "American".
  const PLACE_WORDS = [
    ["Europe", "europe|european|pan-european"], ["EU", "eu|european union"], ["DACH", "dach|german[- ]speaking"], ["Nordics", "nordics?|scandinavian?"], ["Baltics", "baltics?"], ["Benelux", "benelux"],
    ["UK and Ireland", "uk (and|&) ireland|uk/ireland"], ["Central and Eastern Europe", "cee|central (and|&) eastern europe(an)?|eastern europe(an)?"], ["Southern Europe", "southern europe(an)?"],
    ["North America", "north americans?|north america"], ["Latin America", "latam|latin americans?|latin america|south americans?|south america"], ["MENA", "mena|middle east(ern)?( (and|&) north africa)?"], ["GCC", "gcc|the gulf|gulf (states|region)"],
    ["Sub-Saharan Africa", "sub[- ]saharan( africa)?"], ["Africa", "africa|africans?"], ["South Asia", "south asian?"], ["Southeast Asia", "south[- ]?east asian?|asean"], ["East Asia", "east asian?"], ["Asia", "asia|asian|apac"], ["Oceania", "oceania|anz"],
    ["United States", "usa|u\\.s\\.a?\\.?|united states( of america)?|americans?|america"], ["United Kingdom", "uk|u\\.k\\.|united kingdom|british|britain"], ["United Arab Emirates", "uae|u\\.a\\.e\\.|united arab emirates|emirati|dubai"], ["Turkey", "turkey|turkiye|turkish"],
    ["Germany", "germany|german"], ["France", "france|french"], ["Spain", "spain|spanish"], ["Italy", "italy|italian"], ["Portugal", "portugal|portuguese"], ["Netherlands", "(the )?netherlands|dutch|holland"], ["Belgium", "belgium|belgian"], ["Switzerland", "switzerland|swiss"], ["Austria", "austria|austrian"],
    ["Sweden", "sweden|swedish"], ["Denmark", "denmark|danish"], ["Finland", "finland|finnish"], ["Norway", "norway|norwegian"], ["Iceland", "iceland|icelandic"], ["Ireland", "ireland|irish"], ["Poland", "poland|polish"], ["Czechia", "czechia|czech republic|czech"], ["Slovakia", "slovakia|slovak"], ["Hungary", "hungary|hungarian"], ["Romania", "romania|romanian"], ["Bulgaria", "bulgaria|bulgarian"], ["Greece", "greece|greek"], ["Croatia", "croatia|croatian"], ["Serbia", "serbia|serbian"], ["Slovenia", "slovenia|slovenian"], ["Ukraine", "ukraine|ukrainian"], ["Estonia", "estonia|estonian"], ["Latvia", "latvia|latvian"], ["Lithuania", "lithuania|lithuanian"],
    ["Israel", "israel|israeli"], ["Saudi Arabia", "saudi arabia|saudi|ksa"], ["Egypt", "egypt|egyptian"], ["Nigeria", "nigeria|nigerian"], ["Kenya", "kenya|kenyan"], ["South Africa", "south africa|south african"], ["Morocco", "morocco|moroccan"], ["Tunisia", "tunisia|tunisian"], ["Ghana", "ghana|ghanaian"],
    ["India", "india|indian"], ["Pakistan", "pakistan|pakistani"], ["Bangladesh", "bangladesh|bangladeshi"], ["Singapore", "singapore|singaporean"], ["Indonesia", "indonesia|indonesian"], ["Malaysia", "malaysia|malaysian"], ["Thailand", "thailand|thai"], ["Vietnam", "vietnam|vietnamese"], ["Philippines", "(the )?philippines|filipino"], ["China", "china|chinese"], ["Japan", "japan|japanese"], ["South Korea", "south korean?|korean?"], ["Taiwan", "taiwan|taiwanese"], ["Hong Kong", "hong kong"],
    ["Australia", "australia|australian"], ["New Zealand", "new zealand"], ["Canada", "canada|canadian"], ["Mexico", "mexico|mexican"], ["Brazil", "brazil|brazilian"], ["Argentina", "argentina|argentine|argentinian"], ["Colombia", "colombia|colombian"], ["Chile", "chile|chilean"], ["Peru", "peru|peruvian"],
  ];
  for (const c of COUNTRIES) if (!PLACE_WORDS.some(([id]) => id === c)) PLACE_WORDS.push([c, fold(c)]);
  // Cities are read as their country, and only when no country or region is named.
  const CITIES = {
    Turkey: "istanbul|ankara|izmir", "United Kingdom": "london|manchester|edinburgh", Germany: "berlin|munich|hamburg|cologne", France: "paris|lyon", Spain: "madrid|barcelona", Portugal: "lisbon|porto", Italy: "milan|rome|turin", Netherlands: "amsterdam|rotterdam|eindhoven",
    Belgium: "brussels|ghent", Switzerland: "zurich|geneva|lausanne", Austria: "vienna", Sweden: "stockholm", Denmark: "copenhagen", Finland: "helsinki", Norway: "oslo", Ireland: "dublin", Poland: "warsaw|krakow", Czechia: "prague", Hungary: "budapest", Romania: "bucharest", Greece: "athens", Estonia: "tallinn", Latvia: "riga", Lithuania: "vilnius",
    Israel: "tel aviv", "United Arab Emirates": "abu dhabi", "Saudi Arabia": "riyadh", Egypt: "cairo", Nigeria: "lagos", Kenya: "nairobi", "South Africa": "cape town|johannesburg", India: "bangalore|bengaluru|mumbai|delhi|new delhi", Indonesia: "jakarta", Thailand: "bangkok", Vietnam: "ho chi minh city|hanoi", Malaysia: "kuala lumpur", Philippines: "manila",
    China: "beijing|shanghai|shenzhen", Japan: "tokyo|osaka", "South Korea": "seoul", Taiwan: "taipei", Australia: "sydney|melbourne", Canada: "toronto|vancouver|montreal", Mexico: "mexico city", Brazil: "sao paulo", Argentina: "buenos aires", Colombia: "bogota", Peru: "lima",
    "United States": "san francisco|silicon valley|bay area|new york|nyc|boston|austin|los angeles|seattle|miami|chicago",
  };
  // Every alternative on its own, longest first.
  const splitAlt = (s) => {
    const out = []; let depth = 0, cur = "";
    for (const ch of s) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "|" && !depth) { out.push(cur); cur = ""; } else cur += ch;
    }
    return [...out, cur];
  };
  const PLACE_RES = PLACE_WORDS.flatMap(([id, words]) => splitAlt(words).map((w) => ({ id, w })))
    .sort((a, b) => b.w.length - a.w.length)
    .map(({ id, w }) => ({ id, re: new RegExp(`(?<![\\w-])(?:${w})(?![\\w])`, "g") }));

  // ── Stages ─────────────────────────────────────────────────────────────────
  const STAGES = [["pre-seed", "Pre-seed"], ["seed", "Seed"], ["series-a", "Series A"], ["series-b", "Series B"], ["growth", "Series C and later"]].map(([id, label]) => ({ id, label }));
  const STAGE_IDS = STAGES.map((s) => s.id);
  const stageLabel = (id) => (STAGES.find((s) => s.id === id) || {}).label || id;
  const STAGE_OF = {
    "pre-seed": ["pre-seed"], angel: ["pre-seed"], "friends & family": ["pre-seed"], self: ["pre-seed"],
    seed: ["seed"], bridge: ["seed"], "series a": ["series-a"], "series a(+)": ["series-a", "series-b"], "series b": ["series-b"],
    "series c": ["growth"], "series d": ["growth"], "series d+": ["growth"], "series d & beyond": ["growth"], "growth/late": ["growth"], "secondary sale": ["growth"],
  };
  const EARLY = new Set(["pre-seed", "seed", "series-a"]);

  const month = (d) => {
    const m = /^(\d{4})-(\d{2})/.exec(d || "");
    return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m[2] - 1]} ${m[1]}` : "";
  };

  // The best evidence for a company's stage: a dated round, then the label its
  // portfolio gives it, then how recently it joined. `sure` is false for the
  // last two kinds of guess; `ids: null` means the data doesn't say.
  // "joined in 2026"; accelerators list next year's batch ahead: "2027 batch".
  const yearText = (c, year) => (Number(c.year) > year ? `${c.year} batch` : `${yearLabel(c.source).toLowerCase()} in ${c.year}`);

  function stageOf(c, year) {
    for (const r of c.rounds || []) {
      const ids = STAGE_OF[fold(r.stage)];
      if (ids) return { ids, sure: true, text: `${r.stage}, ${month(r.date)}` };
    }
    const joined = Number(c.year) || 0;
    const old = joined > 0 && joined < year - 6;
    const label = fold(c.stage);
    // An undated label is only trusted while the company is fairly new.
    if (STAGE_OF[label] && !(old && STAGE_OF[label].some((id) => EARLY.has(id)))) {
      const fresh = joined >= year - 3;
      return { ids: STAGE_OF[label], sure: fresh && STAGE_OF[label].length === 1, text: fresh ? c.stage : `${c.stage} when listed${joined ? ` (${yearText(c, year)})` : ", no date"}` };
    }
    if (c.isUnicorn) return { ids: ["growth"], sure: false, text: "Unicorn, so likely later stage" };
    if (label === "growth") return { ids: ["series-b", "growth"], sure: false, text: "Growth stage, per Y Combinator" };
    if (joined >= year - 1) return { ids: ["pre-seed", "seed"], sure: false, text: `Likely pre-seed or seed: ${yearText(c, year)}` };
    if (label === "early" && !old) return { ids: ["pre-seed", "seed", "series-a"], sure: false, text: "Early stage, per Y Combinator" };
    return { ids: null, old, text: "Stage not known" };
  }

  // [min, max] people, or null.
  function teamOf(c) {
    if (Number(c.teamSize) > 0) return [Number(c.teamSize), Number(c.teamSize)];
    const m = /^(\d+)(?:-(\d+))?$/.exec(c.teamSizeRange || "");
    return m ? [Number(m[1]), Number(m[2] || m[1])] : null;
  }

  // Exited, closed and acquired companies are never raising.
  const GONE = /^(exit|exited|dissolved)$/;
  // A startup whose domain is for sale is not raising either.
  const investable = (c) => !c.isExit && c.websiteStatus !== "parked" && !["acquired", "public", "inactive"].includes(c.status) && !GONE.test(fold(c.stage));

  // ── Matching ───────────────────────────────────────────────────────────────
  const WEIGHT = { yes: 1, likely: 0.6, unknown: 0.2 };
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordRe = (w) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(fold(w))}`, "u");

  // Prepare once per thesis; then call the result for every company.
  // How good the moment is to talk: likely to raise soon, just joined or moving
  // comes first. Who raised in the last six months has just closed a round.
  const LIKELY = 1.8; // times the usual odds, as in find.js
  function moment(c, now) {
    const months = (date) => (now - Date.parse(date)) / 2629800000;
    const last = (c.rounds || [])[0];
    const since = last ? months(last.date) : null;
    if (c.isExit || c.listed === false) return 0;
    if (since !== null && since < 6) return -1;
    if (c.raiseSoon && c.raiseSoon.phase === "early" && c.raiseSoon.times >= LIKELY) return 4 + Math.min(2.5, c.raiseSoon.times / 1.5);
    if (c.newSince && months(c.newSince) < 3) return 4;
    if (c.rise) return 4;
    return since === null ? 0 : Math.max(0, 2.5 - Math.abs(since - 18) / 12);
  }

  function matcher(thesis, { now = new Date() } = {}) {
    const t = clean(thesis);
    const year = now.getFullYear();
    const wanted = countriesOf(t.places);
    for (const c of countriesOf(t.notPlaces)) wanted.delete(c);
    const unwanted = countriesOf(t.notPlaces);
    const words = t.words.map((w) => [w, wordRe(w)]);
    const notWords = t.notWords.map(wordRe);
    const earlyOnly = t.stages.length > 0 && t.stages.every((s) => EARLY.has(s));
    const criteria = [t.themes.length, t.places.length, t.stages.length, t.since, t.teamMin || t.teamMax, t.words.length, t.hiring, t.fresh, t.accelerators.length].filter(Boolean).length;

    const newest = new Date(now - 30 * 86400000).toISOString().slice(0, 10);

    return (c) => {
      if (!criteria && !t.notThemes.length && !t.notPlaces.length && !t.notWords.length) return null;
      if (!investable(c)) return null;
      if (t.fresh && !(c.newSince >= newest)) return null;
      const reasons = [];
      const add = (state, text) => reasons.push({ state, text });
      let text = null;
      let extra = 0;
      const body = () => (text == null ? (text = fold(`${c.name}\n${c.description || ""}\n${(c.tags || []).join("\n")}`)) : text);
      const themes = t.themes.length || t.notThemes.length ? themesOf(c.tags) : null;

      if (t.accelerators.length) {
        if (![c.source, ...(c.alsoIn || [])].some((s) => t.accelerators.includes(s))) return null;
        add("yes", "");
      }
      if (t.fresh) add("yes", `Just joined, listed ${c.newSince}`);
      if (unwanted.size && unwanted.has(c.country)) return null;
      if (t.places.length) {
        if (!c.country) add("unknown", "Country not known");
        else if (wanted.has(c.country)) add("yes", c.country);
        else return null;
      }
      if (t.notThemes.some((id) => themes.has(id))) return null;
      if (notWords.some((re) => re.test(body()))) return null;
      if (t.themes.length) {
        const hit = t.themes.filter((id) => themes.has(id));
        extra = Math.max(0, hit.length - 1);
        if (hit.length) add("yes", hit.map((id) => THEME.get(id).label).join(", "));
        else {
          const said = t.themes.filter((id) => THEME.get(id).word.test(body()));
          if (!said.length) return null;
          add("likely", `Description mentions ${said.map((id) => THEME.get(id).label).join(", ")}`);
        }
      }
      if (words.length) {
        const hit = words.filter(([, re]) => re.test(body())).map(([w]) => w);
        if (!hit.length) return null;
        add("yes", `Mentions “${hit.join("”, “")}”`);
      }
      if (t.stages.length) {
        const s = stageOf(c, year);
        if (!s.ids) {
          if (s.old && earlyOnly) return null; // joined 7+ years ago and says nothing: not raising a first round
          add("unknown", s.text);
        } else if (s.ids.some((id) => t.stages.includes(id))) add(s.sure ? "yes" : "likely", s.text);
        else return null;
      }
      if (t.since) {
        const y = Number(c.year);
        if (!y) add("unknown", "Year not known");
        else if (y >= t.since) add("yes", `${yearLabel(c.source)} in ${y}`);
        else return null;
      }
      if (t.teamMin || t.teamMax) {
        const n = teamOf(c);
        const lo = t.teamMin || 0, hi = t.teamMax || Infinity;
        if (!n) add("unknown", "Team size not known");
        else if (n[1] < lo || n[0] > hi) return null;
        else add(n[0] >= lo && n[1] <= hi ? "yes" : "likely", `${n[0] === n[1] ? n[0] : n.join("–")} ${n[1] === 1 ? "person" : "people"}`);
      }
      if (t.hiring) {
        if (c.isHiring === false) return null;
        add(c.isHiring ? "yes" : "unknown", c.isHiring ? "Hiring now" : "Hiring not known");
      }

      const gaps = reasons.filter((r) => r.state === "unknown").length;
      if (gaps && (t.confirmed || gaps > reasons.length / 2)) return null;
      const guesses = reasons.filter((r) => r.state === "likely").length;
      if (guesses && t.confirmed) return null;
      const fit = gaps ? "possible" : guesses ? "good" : "strong";
      const share = reasons.length ? reasons.reduce((n, r) => n + WEIGHT[r.state], 0) / reasons.length : 1;
      // Between equals: the right moment first, then signs of life.
      const life = extra + moment(c, now) + (c.isHiring ? 1.5 : 0) + (c.topCompany ? 1 : 0) + ((c.founders || []).length ? 0.5 : 0) +
        Math.max(0, 3 - (year - (Number(c.year) || 0))) - (c.listed === false ? 3 : 0);
      return { fit, score: { strong: 2000, good: 1000, possible: 0 }[fit] + share * 100 + life, reasons: reasons.filter((r) => r.text) };
    };
  }
  const match = (company, thesis, opts) => matcher(thesis, opts)(company);

  // Best first. Returns [{ company, fit, score, reasons }].
  function rank(companies, thesis, opts) {
    const m = matcher(thesis, opts);
    const out = [];
    for (const company of companies) {
      const r = m(company);
      if (r) out.push({ company, ...r });
    }
    out.sort((a, b) => b.score - a.score);
    if (!(opts && opts.once)) return out;
    // A startup in two portfolios has two records: the one that fits better stays.
    const twins = new Set();
    return out.filter(({ company: c }) => {
      if (twins.has(c.id)) return false;
      for (const id of c.sameAs || []) twins.add(id);
      return true;
    });
  }

  // ── A thesis ───────────────────────────────────────────────────────────────
  const uniq = (a) => [...new Set(a)];
  const plainWord = (w) => String(w).replace(/[^\p{L}\p{N}\p{M} +-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  const ACCELERATORS = {
    yc: "y combinator|yc", techstars: "techstars", antler: "antler", 500: "500 global|500 startups", ef: "entrepreneur first", alchemist: "alchemist", plugandplay: "plug (and|&) play",
    sosv: "sosv|hax|indiebio", speedrun: "speedrun", itucekirdek: "itu cekirdek", sparklabs: "sparklabs?", founderinstitute: "founder institute",
    cdl: "creative destruction lab|cdl", startx: "startx", parallel18: "parallel ?18", era: "era nyc|entrepreneurs roundtable",
    seedcamp: "seedcamp", startmate: "startmate", startupwiseguys: "startup wise ?guys", jstartup: "j-startup|jstartup",
    iterative: "iterative(?: vc)", surge: "peak xv|surge accelerator", astanahub: "astana ?hub|silkway accelerator", platanus: "platanus",
    baobab: "baobab", startupchile: "start-?up chile", villageglobal: "village global", foundersfactory: "founders factory",
    catalonia: "catalonia(?:n)? startup hub|barcelona (?:&|and) catalonia", sbir: "sbir|sttr", kima: "kima(?: ventures)?", a16z: "a16z(?! speedrun)|andreessen(?: horowitz)?", indexventures: "index ventures",
    northzone: "northzone", svangel: "sv angel", pointnine: "point ?nine", khosla: "khosla(?: ventures)?", imec: "imec(?:.?istart)?",
    workup: "workup giri[sş]imcilik|i[sş] bankas[iı] workup", kworks: "kworks", lonca: "lonca giri[sş]imcilik|kuveyt t[uü]rk lonca", pilot: "t[uü]rk telekom p[iİ]lot", qnbeyond: "qnbeyond", turkeyprograms: "in4startups|hubrica", vc212: "212(?: vc| capital| growth fund| next)|simya vc",
    aef: "alibaba (?:hong kong )?entrepreneurs? fund|alibaba hk", zhenfund: "zhen ?fund", miracleplus: "miracle ?plus|yc china", eic: "eic accelerator|european innovation council|sme instrument",
  };
  const ACCELERATOR_NAMES = {
    yc: "Y Combinator", techstars: "Techstars", antler: "Antler", 500: "500 Global", ef: "Entrepreneur First", alchemist: "Alchemist", plugandplay: "Plug and Play",
    sosv: "SOSV", speedrun: "a16z speedrun", itucekirdek: "İTÜ Çekirdek", sparklabs: "SparkLabs", founderinstitute: "Founder Institute",
    cdl: "Creative Destruction Lab", startx: "StartX", parallel18: "parallel18", era: "ERA",
    seedcamp: "Seedcamp", startmate: "Startmate", startupwiseguys: "Startup Wise Guys", jstartup: "J-Startup",
    iterative: "Iterative", surge: "Surge (Peak XV)", astanahub: "Astana Hub", platanus: "Platanus",
    baobab: "Baobab Network", startupchile: "Start-Up Chile", villageglobal: "Village Global", foundersfactory: "Founders Factory",
    catalonia: "Barcelona & Catalonia Startup Hub", sbir: "US SBIR awards", kima: "Kima Ventures", a16z: "Andreessen Horowitz", indexventures: "Index Ventures",
    northzone: "Northzone", svangel: "SV Angel", pointnine: "Point Nine", khosla: "Khosla Ventures", imec: "imec.istart",
    workup: "Workup (İş Bankası)", kworks: "KWORKS", lonca: "Lonca (Kuveyt Türk)", pilot: "PİLOT (Türk Telekom)", qnbeyond: "QNBEYOND", turkeyprograms: "More Turkish programs", vc212: "212 and Simya VC", turkeyraised: "Turkish startups with a round or exit",
    aef: "Alibaba Entrepreneurs Fund (HK)", zhenfund: "ZhenFund", miracleplus: "MiraclePlus", eic: "EIC Accelerator (EU)",
  };
  // Whatever comes in (a link, a form, the API), only known values come out.
  // What a startup's year means: these accelerators publish when it was founded,
  // the others when it joined. SOSV does a bit of both.
  const yearLabel = (source) => (["speedrun", "ef", "sparklabs"].includes(source) ? "Founded" : source === "sosv" ? "Joined or founded" : source === "sbir" ? "First award" : "Joined");

  function clean(t = {}) {
    const arr = (v) => (Array.isArray(v) ? v : []).map(String);
    const int = (v, lo, hi) => { const n = parseInt(v, 10); return n >= lo && n <= hi ? n : 0; };
    const themes = uniq(arr(t.themes).filter((x) => THEME.has(x)));
    const wordsOf = (v) => uniq(arr(v).map(plainWord).filter((x) => x.length > 1)).slice(0, 12);
    return {
      themes,
      notThemes: uniq(arr(t.notThemes).filter((x) => THEME.has(x) && !themes.includes(x))),
      places: uniq(arr(t.places).filter(isPlace)),
      notPlaces: uniq(arr(t.notPlaces).filter(isPlace)),
      stages: STAGE_IDS.filter((s) => arr(t.stages).includes(s)),
      since: int(t.since, 1990, 2100),
      teamMin: int(t.teamMin, 1, 1e6),
      teamMax: int(t.teamMax, 1, 1e6),
      words: wordsOf(t.words),
      notWords: wordsOf(t.notWords),
      accelerators: uniq(arr(t.accelerators).filter((x) => Object.hasOwn(ACCELERATORS, x))),
      hiring: !!t.hiring,
      fresh: !!t.fresh,
      confirmed: !!t.confirmed,
    };
  }
  function isEmpty(thesis) {
    const t = clean(thesis);
    return !Object.entries(t).some(([k, v]) => k !== "confirmed" && (Array.isArray(v) ? v.length : v));
  }

  // "sector.fintech.ai_in.DACH.Turkey_stage.seed": readable, and none of it
  // needs escaping in a link.
  const KEYS = { sector: "themes", not: "notThemes", in: "places", outside: "notPlaces", stage: "stages", words: "words", without: "notWords", from: "accelerators" };
  const NUMS = { since: "since", min: "teamMin", max: "teamMax" };
  const YES = { hiring: "hiring", new: "fresh", confirmed: "confirmed" };
  function toParam(thesis) {
    const t = clean(thesis);
    return [
      ...Object.entries(KEYS).filter(([, k]) => t[k].length).map(([p, k]) => [p, ...t[k]].join(".")),
      ...Object.entries(NUMS).filter(([, k]) => t[k]).map(([p, k]) => `${p}.${t[k]}`),
      ...Object.entries(YES).filter(([, k]) => t[k]),
    ].map((x) => (Array.isArray(x) ? x[0] : x)).join("_");
  }
  function fromParam(s) {
    const t = {};
    for (const part of String(s || "").slice(0, 2000).split("_")) {
      const [key, ...values] = part.split(".");
      if (Object.hasOwn(KEYS, key)) t[KEYS[key]] = values;
      else if (Object.hasOwn(NUMS, key)) t[NUMS[key]] = values[0];
      else if (Object.hasOwn(YES, key)) t[YES[key]] = true;
    }
    return clean(t);
  }

  // Either form, as typed by a person: a link's short form or plain English.
  const readThesis = (s, opts) => (/^(?:(?:sector|not|in|outside|stage|words|without|from|since|min|max)\.|(?:hiring|new|confirmed)(?:_|$))/.test(String(s || "").trim()) ? { thesis: fromParam(String(s).trim()), notes: [] } : parseThesis(s, opts));

  // One line for people: "Seed · Fintech · Turkey · up to 50 people · not Crypto".
  function describe(thesis) {
    const t = clean(thesis);
    const label = (id) => THEME.get(id).label;
    return [
      stagesText(t.stages),
      t.themes.map(label).join(", "),
      t.places.join(", "),
      t.words.length && `mentions ${t.words.join(" or ")}`,
      t.since && `joined ${t.since} or later`,
      t.teamMin && t.teamMax ? `${t.teamMin}–${t.teamMax} people` : t.teamMax ? `up to ${t.teamMax} people` : t.teamMin && `${t.teamMin}+ people`,
      t.hiring && "hiring",
      t.fresh && "added in the last 30 days",
      t.accelerators.length && `from ${t.accelerators.map((id) => ACCELERATOR_NAMES[id]).join(", ")}`,
      (t.notThemes.length || t.notWords.length || t.notPlaces.length) && `not ${[...t.notThemes.map(label), ...t.notWords, ...t.notPlaces].join(", ")}`,
    ].filter(Boolean).join(" · ");
  }
  // Neighbouring stages read as a range.
  function stagesText(stages) {
    const ix = stages.map((s) => STAGE_IDS.indexOf(s));
    if (ix.length > 2 && ix[ix.length - 1] - ix[0] === ix.length - 1) return `${stageLabel(stages[0])} to ${stageLabel(stages[stages.length - 1])}`;
    return stages.map(stageLabel).join(", ");
  }

  // ── Reading a thesis written in plain English ──────────────────────────────
  const STAGE_RES = [
    ["pre-seed", /\bpre-?\s?seed\b|\b(first|earliest) che(ck|que)s?\b|\bidea[- ]stage\b|\bearliest stages?\b|\binception\b|\bday (zero|one)\b/g],
    ["seed", /(?<!pre)(?<!pre[- ])\bseed\b/g],
    ["series-a", /\bseries[- ]?a\b/g],
    ["series-b", /\bseries[- ]?b\b/g],
    ["growth", /\bseries[- ]?[c-f]\b\+?|\bgrowth[- ](stage|equity|rounds?)\b|\blate(r)?[- ]stage\b/g],
  ];
  const CANNOT = [
    ["revenue or growth numbers", /\b(arr|mrr|revenues?|profitab\w+|traction|growing \d+)\b/],
    ["who the founders are", /\b(female|women|woman|diverse|underrepresented|minority|repeat|second[- ]time|technical)[- ](led|founders?|founded|teams?|co-?founders?)\b/],
    ["valuation or ownership", /\b(valuations?|ownership|board seats?|equity stake)\b/],
    ["patents", /\b(patents?|patented)\b/],
  ];
  const NOT = /\b(?:we (?:do not|don't|never|won't) (?:invest in|back|fund|do|touch)|do not|don't|never|avoid(?:ing)?|except(?: for)?|exclud(?:e|es|ing)|stay away from|other than|without|not(?! (?:only|just|limited))|no(?![-\s](?:code|matter)))\b/;
  const NOT_ENDS = /\b(?:but|based|located|headquartered|although|only in|we (?:back|invest|like|love|focus))\b/;
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const num = (s) => NUM[s] || parseInt(String(s).replace(/[.,\s]/g, ""), 10) || 0;
  const money = (n, like) => `${(/[€$£]/.exec(like) || [""])[0]}${n >= 1e6 ? `${Math.round(n / 1e5) / 10}M` : `${Math.round(n / 1e3)}K`}`;
  const amount = (n, unit) => parseFloat(String(n).replace(",", ".")) * (/^(m|mn|mio|million)$/.test(unit) ? 1e6 : /^(k|thousand)$/.test(unit) ? 1e3 : 1);

  function takePlaces(text) {
    const found = [];
    let rest = text;
    for (const { id, re } of PLACE_RES) {
      rest = rest.replace(re, (hit, ...args) => {
        found.push([args[args.length - 2], id]);
        return " ".repeat(hit.length);
      });
    }
    return { places: uniq(found.sort((a, b) => a[0] - b[0]).map((x) => x[1])), rest };
  }

  // "A Berlin fund investing in Africa" wants Africa: where the fund itself sits
  // only counts when it names no other place.
  const HOME = /\b(?:we are|we're|i am|i'm|funds?|firm|investors?|vcs?|venture capital|office|team)\b[^.,;\n]{0,30}\b(?:based|headquartered|located) (?:in|out of) [^.,;\n]+|\b[a-z]+(?: [a-z]+)?[- ]based (?:[\w-]+ ){0,3}(?:funds?|firm|investors?|vcs?|venture capital)\b|\b(?:a|an|the|as) [a-z]+ (?:(?:seed|early[- ]stage|venture|vc|micro) )*(?:fund|firm|vc|investor)\b/g;
  function wantedPlaces(text) {
    const all = takePlaces(text);
    const away = takePlaces(text.replace(HOME, " , "));
    if (away.places.length) return { places: away.places, rest: all.rest, city: false };
    if (all.places.length) return { ...all, city: false };
    const cities = Object.entries(CITIES).flatMap(([c, words]) => {
      const m = new RegExp(`\\b(?:${words})\\b`).exec(text);
      return m ? [[m.index, c]] : [];
    }).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return { places: cities, rest: all.rest, city: cities.length > 0 };
  }

  function takeStages(text) {
    const hits = [];
    // "Series A and B" names two stages; "Series B+" and "Seed and beyond" run on.
    text = text.replace(/\bseries[- ]?([a-f])(\s*(?:and|&|\/|or|to|through|-|–|—|,)\s*)([a-f])\b/g, "series $1$2series $3")
      .replace(/\b(series[- ]?[a-f])\+/g, "$1 to growth stage").replace(/\b(seed|series[- ]?[a-f]) (?:(?:and|or) (?:later|beyond|above|up)|onwards?)\b/g, "$1 to growth stage");
    for (const [id, re] of STAGE_RES) for (const m of text.matchAll(re)) hits.push({ i: STAGE_IDS.indexOf(id), at: m.index, end: m.index + m[0].length });
    hits.sort((a, b) => a.at - b.at);
    const out = new Set(hits.map((x) => x.i));
    hits.forEach((x, n) => {
      const next = hits[n + 1];
      if (next && /^\s*(to|through|until|up to|-|–|—|→|\/?\s*through to)\s*$/.test(text.slice(x.end, next.at))) for (let i = x.i; i <= next.i; i++) out.add(i);
      if (/\bup to( and including)?\s*$/.test(text.slice(0, x.at)) && !(n && /^\s*up to/.test(text.slice(hits[n - 1].end, x.at)))) for (let i = 0; i <= x.i; i++) out.add(i);
    });
    if (/\bearly[- ]stage\b/.test(text) && !out.size) [0, 1, 2].forEach((i) => out.add(i));
    return [...out].sort().map((i) => STAGE_IDS[i]);
  }

  // Returns { thesis, notes }: what was understood, plus plain-language notes on
  // assumptions made and on wishes this data cannot check.
  function parseThesis(input, { now = new Date() } = {}) {
    const raw = String(input || "").slice(0, 5000);
    const quoted = [...raw.matchAll(/["“]([^"“”]{2,40})["”]/g)].map((m) => m[1]);
    // "US" the country, not "us" the investors; "SEA" the region, not the sea.
    const text = fold(raw.replace(/["“][^"“”]{2,40}["”]/g, " ").replace(/\bUS\b/g, "USA").replace(/\bSEA\b/g, "Southeast Asia")).replace(/[’‘]/g, "'").replace(/[ \t]+/g, " ").replace(/techs\b/g, "tech");

    // Split every sentence into what they want and what they don't.
    let yes = "", no = "";
    for (const sentence of text.split(/(?<!\b[a-z])\.(?=\s|$)|[;\n!?]+/)) {
      let rest = sentence;
      for (let m; (m = NOT.exec(rest)); ) {
        yes += `${rest.slice(0, m.index)} `;
        const after = rest.slice(m.index + m[0].length);
        const end = NOT_ENDS.exec(after);
        no += `${end ? after.slice(0, end.index) : after} , `;
        rest = end ? after.slice(end.index + (/^but$/.test(end[0]) ? 3 : 0)) : "";
        if (end && /^we /.test(end[0])) { yes += `${rest} `; rest = ""; }
      }
      yes += `${rest} \n `;
    }

    const p = wantedPlaces(yes);
    const np = takePlaces(no);
    // "B2B fintech" is fintech, not fintech plus every B2B company.
    const themesIn = (s) => {
      const ids = THEMES.filter((x) => x.word.test(s)).map((x) => x.id);
      return ids.length > 1 && !/\bsaas\b|software\b/.test(s) ? ids.filter((id) => id !== "saas") : ids;
    };
    const t = { themes: themesIn(p.rest), notThemes: themesIn(np.rest), places: p.places, notPlaces: np.places, stages: takeStages(yes), words: quoted, accelerators: [] };
    const notes = [];
    if (p.city) notes.push("Cities are matched by country");

    // Wanting every sector is the same as no sector filter.
    if (/\b(sector|industry)[- ]agnostic\b|\bgeneralists?\b/.test(yes)) t.themes = [];
    if (/\b(geograph(y|ically)|location)[- ]agnostic\b|\b(global(ly)?|worldwide|anywhere)\b/.test(yes) && !p.places.length) notes.push("Any country");

    const people = "(?:people|employees|persons?|staff|team members|ftes?)";
    let m;
    if ((m = new RegExp(`\\b(\\d+)\\s*(?:-|–|to)\\s*(\\d+)\\s*${people}\\b`).exec(yes))) { t.teamMin = num(m[1]); t.teamMax = num(m[2]); }
    else if ((m = new RegExp(`\\b(?:under|below|fewer than|less than|up to|max(?:imum)?(?: of)?|at most|no more than)\\s*(\\d+|${Object.keys(NUM).join("|")})\\s*${people}\\b`).exec(yes)) || (m = /\bteams?\s+(?:of\s+)?(?:under|up to|below|fewer than|less than)\s*(\d+)\b/.exec(yes))) t.teamMax = num(m[1]);
    else if ((m = new RegExp(`\\b(?:over|above|more than|at least|min(?:imum)?(?: of)?)\\s*(\\d+)\\s*${people}\\b`).exec(yes)) || (m = new RegExp(`\\b(\\d+)\\+\\s*${people}\\b`).exec(yes))) t.teamMin = num(m[1]);

    if ((m = /\b(?:founded|started|launched|incorporated|cohorts?|batch(?:es)?|joined|graduated)\s+(in|since|after|from)\s+(20\d\d)\b/.exec(yes))) t.since = Number(m[2]) + (m[1] === "after" ? 1 : 0);
    else if ((m = /\b(?:founded|started|launched|joined|companies|startups)\b[^.\n]{0,20}\b(?:last|past)\s+(\d|one|two|three|four|five)\s+years?\b/.exec(yes)) || (m = /\b(?:under|less than|younger than|up to)\s+(\d|one|two|three|four|five)\s+years?\s+old\b/.exec(yes))) t.since = now.getFullYear() - num(m[1]);
    if (t.since) notes.push("Year is when a startup joined its accelerator, not when it was founded");

    if (/\bhiring\b/.test(yes)) t.hiring = true;
    for (const [id, words] of Object.entries(ACCELERATORS)) if (new RegExp(`\\b(?:${words})\\b`).test(yes)) t.accelerators.push(id);

    // Ticket size says something about the stage when nothing else does.
    if (!t.stages.length && (m = /[€$£]\s?(\d+(?:[.,]\d+)?)\s?(k|m|mn|mio|million|thousand)?\b(?:\s?(?:-|–|to|and)\s?[€$£]?\s?(\d+(?:[.,]\d+)?)\s?(k|m|mn|mio|million|thousand)?\b)?/.exec(yes)) && /\b(che(ck|que)s?|tickets?|invest(s|ing|ments?)?|write|deploy)\b/.test(yes)) {
      const top = m[3] ? amount(m[3], m[4] || m[2]) : amount(m[1], m[2]);
      if (top >= 1e4) {
        t.stages = top <= 3e5 ? ["pre-seed"] : top <= 1.5e6 ? ["pre-seed", "seed"] : top <= 5e6 ? ["seed", "series-a"] : top <= 2e7 ? ["series-a", "series-b"] : ["series-b", "growth"];
        notes.push(`Read a ticket of up to ${money(top, m[0])} as ${stagesText(t.stages)}`);
      }
    }
    for (const [what, re] of CANNOT) if (re.test(yes)) notes.push(`This data can't tell ${what}`);
    return { thesis: clean(t), notes };
  }

  // ── Funds ──────────────────────────────────────────────────────────────────
  // A thesis read off a fund's own deals (data/funds.json): the sectors, places
  // and stages that make up a real share of them.
  function fromFund(fund) {
    const share = (pairs, min, max) => {
      const total = fund.rounds || 1;
      const big = pairs.filter(([, n]) => n >= 2 && n / total >= min);
      return (big.length ? big : pairs.slice(0, 1)).slice(0, max).map(([k]) => k);
    };
    let places = share(fund.countries || [], 0.12, 6);
    const covered = (fund.countries || []).filter(([c]) => places.includes(c)).reduce((n, x) => n + x[1], 0);
    if ((fund.countries || []).length >= 7 && covered / (fund.rounds || 1) < 0.6) places = ["Europe"];
    const staged = (fund.stages || []).reduce((n, x) => n + x[1], 0);
    const stages = (fund.stages || []).filter(([, n]) => n / (staged || 1) >= 0.2).map(([s]) => s);
    return clean({ themes: share(fund.themes || [], 0.12, 5), places, stages });
  }

  // The other way round, for founders: funds whose deals look like this startup.
  function rankFunds(funds, thesis) {
    const t = clean(thesis);
    const wanted = countriesOf(t.places);
    for (const c of countriesOf(t.notPlaces)) wanted.delete(c);
    const part = (pairs, ok) => (pairs || []).reduce((n, [k, v]) => n + (ok(k) ? v : 0), 0);
    const out = [];
    for (const fund of funds) {
      const hits = [];
      if (t.themes.length) hits.push(["sector", Math.max(0, ...t.themes.map((id) => part(fund.themes, (k) => k === id))), fund.rounds]);
      if (t.places.length) hits.push(["place", part(fund.countries, (k) => wanted.has(k)), fund.rounds]);
      if (t.stages.length) hits.push(["stage", part(fund.stages, (k) => t.stages.includes(k)), (fund.stages || []).reduce((n, x) => n + x[1], 0)]);
      if (hits.some(([, n]) => !n)) continue;
      // Share of its deals that fit, with a little credit for doing it often.
      const score = hits.reduce((s, [, n, total]) => s * (n / Math.max(1, total)), 1) ** (1 / (hits.length || 1)) + Math.min(0.35, Math.log10(1 + Math.min(...hits.map((x) => x[1]), fund.rounds)) / 4);
      out.push({ fund, score, hits });
    }
    return out.sort((a, b) => b.score - a.score || b.fund.rounds - a.fund.rounds);
  }

  return { THEMES, STAGES, REGIONS, COUNTRIES, STAGE_OF, ACCELERATOR_NAMES, yearLabel, yearText, investable, fold, themesOf, themesOfTag, countriesOf, stageOf, stageLabel, matcher, match, rank, clean, isEmpty, toParam, fromParam, describe, parseThesis, readThesis, fromFund, rankFunds };
});
