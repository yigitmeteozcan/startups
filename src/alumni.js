// Where founders worked before: "ex-Palantir", "5 years at Stripe".
//
// Read from the lines founders write about themselves on their accelerator's page
// (almost all of them Y Combinator). Only a sentence that says they worked there
// counts: "sold to Apple", "turned down Google" and "backed by the founders of
// Stripe" name the same companies and mean something else. What was read is kept
// next to each name, so everybody can check it.
//
// Accelerator pages say little about Turkey: nobody there writes "ex-Peak". Those
// founders come from startup news, one by one, in src/data/mafias.json: who, from
// where, and the article that says so.

const fs = require('fs');
const path = require('path');
const PRESS = require('./data/mafias.json');
// Read by eye, founder by founder, where the rules below say too little or too much.
const FIXES = new Map(require('./data/mafia-fixes.json').map((x) => [`${x.id}|${x.name}`, x]));

// slug, name shown, how it is written, and its country if it is not a world-wide
// name. Names that are also everyday words (Square, Notion, Ramp) only count in a
// sentence about work, like all others; without a spelling ("King", "Insider") a
// name is not looked for in the bios at all, only taken from the news.
const PLACES = [
  ['google', 'Google', 'Google(?! Deep[Mm]ind)(?:X| X| Brain| Research| Cloud| Maps| Search| Ads| Assistant| AI)?|YouTube|Alphabet'],
  ['meta', 'Meta (Facebook)', 'Meta(?: AI)?|Facebook(?: AI)?|Instagram|WhatsApp|Oculus'],
  ['amazon', 'Amazon', 'Amazon(?: Web Services| Robotics)?|AWS'],
  ['microsoft', 'Microsoft', 'Microsoft(?: Research| Azure)?'],
  ['apple', 'Apple', 'Apple'],
  ['uber', 'Uber', 'Uber(?: ATG| Eats| Freight)?'],
  ['tesla', 'Tesla', 'Tesla(?: Motors| Autopilot)?'],
  ['palantir', 'Palantir', 'Palantir'],
  ['stripe', 'Stripe', 'Stripe'],
  ['spacex', 'SpaceX', 'SpaceX|Starlink'],
  ['airbnb', 'Airbnb', 'Airbnb|AirBnB'],
  ['openai', 'OpenAI', 'OpenAI'],
  ['skype', 'Skype', 'Skype', 'Estonia'],
  ['deepmind', 'DeepMind', '(?:Google )?Deep[Mm]ind(?!s? (?:spin|alum\\w+ startup))'],
  ['anthropic', 'Anthropic', 'Anthropic'],
  ['nvidia', 'NVIDIA', 'NVIDIA|Nvidia|NVidia'],
  ['waymo', 'Waymo', 'Waymo'],
  ['cruise', 'Cruise', 'Cruise(?: Automation)?'],
  ['nasa', 'NASA', 'NASA(?: JPL)?|JPL'],
  ['anduril', 'Anduril', 'Anduril'],
  ['scale-ai', 'Scale AI', 'Scale ?AI'],
  ['databricks', 'Databricks', 'Databricks'],
  ['snowflake', 'Snowflake', 'Snowflake'],
  ['coinbase', 'Coinbase', 'Coinbase'],
  ['robinhood', 'Robinhood', 'Robinhood'],
  ['plaid', 'Plaid', 'Plaid'],
  ['brex', 'Brex', 'Brex'],
  ['ramp', 'Ramp', 'Ramp'],
  ['rippling', 'Rippling', 'Rippling'],
  ['square', 'Square (Block)', 'Square'],
  ['paypal', 'PayPal', 'PayPal|Paypal'],
  ['twitter', 'Twitter', 'Twitter'],
  ['linkedin', 'LinkedIn', 'LinkedIn|Linkedin'],
  ['snap', 'Snap', 'Snap(?:chat)?'],
  ['pinterest', 'Pinterest', 'Pinterest'],
  ['tiktok', 'TikTok (ByteDance)', 'TikTok|ByteDance|Bytedance'],
  ['reddit', 'Reddit', 'Reddit'],
  ['netflix', 'Netflix', 'Netflix'],
  ['spotify', 'Spotify', 'Spotify', 'Sweden'],
  ['dropbox', 'Dropbox', 'Dropbox'],
  ['salesforce', 'Salesforce', 'Salesforce'],
  ['shopify', 'Shopify', 'Shopify'],
  ['figma', 'Figma', 'Figma'],
  ['notion', 'Notion', 'Notion'],
  ['doordash', 'DoorDash', 'DoorDash|Doordash'],
  ['instacart', 'Instacart', 'Instacart'],
  ['lyft', 'Lyft', 'Lyft'],
  ['yahoo', 'Yahoo', 'Yahoo'],
  ['ebay', 'eBay', 'eBay|Ebay'],
  ['ibm', 'IBM', 'IBM(?: Research)?'],
  ['intel', 'Intel', 'Intel'],
  ['oracle', 'Oracle', 'Oracle'],
  ['cisco', 'Cisco', 'Cisco'],
  ['samsung', 'Samsung', 'Samsung(?: Research)?'],
  ['bloomberg', 'Bloomberg', 'Bloomberg'],
  ['mckinsey', 'McKinsey', 'McKinsey(?: (?:&|and) (?:Company|Co\\.?))?'],
  ['bain', 'Bain & Company', 'Bain(?! Capital)(?: (?:&|and) (?:Company|Co\\.?))?'],
  ['bcg', 'BCG', 'BCG|Boston Consulting Group'],
  ['goldman-sachs', 'Goldman Sachs', 'Goldman(?: Sachs)?'],
  ['jpmorgan', 'J.P. Morgan', 'J\\.?P\\.? ?Morgan(?: Chase)?'],
  ['morgan-stanley', 'Morgan Stanley', 'Morgan Stanley'],
  ['citadel', 'Citadel', 'Citadel'],
  ['jane-street', 'Jane Street', 'Jane Street'],
  ['two-sigma', 'Two Sigma', 'Two Sigma'],
  ['deloitte', 'Deloitte', 'Deloitte'],
  ['accenture', 'Accenture', 'Accenture'],
  ['pwc', 'PwC', 'PwC|PWC'],
  ['ey', 'EY', 'EY|Ernst (?:&|and) Young'],
  ['kpmg', 'KPMG', 'KPMG'],
  ['blackrock', 'BlackRock', 'BlackRock|Blackrock'],
  ['blackstone', 'Blackstone', 'Blackstone'],
  ['barclays', 'Barclays', 'Barclays'],
  ['citi', 'Citi', 'Citi(?:bank|group)?'],
  ['ubs', 'UBS', 'UBS'],
  ['adobe', 'Adobe', 'Adobe(?: Research)?'],
  ['twitch', 'Twitch', 'Twitch'],
  ['roblox', 'Roblox', 'Roblox'],
  ['datadog', 'Datadog', 'Datadog'],
  ['cloudflare', 'Cloudflare', 'Cloudflare'],
  ['confluent', 'Confluent', 'Confluent'],
  ['atlassian', 'Atlassian', 'Atlassian'],
  ['slack', 'Slack', 'Slack'],
  ['asana', 'Asana', 'Asana'],
  ['hubspot', 'HubSpot', 'HubSpot|Hubspot'],
  ['github', 'GitHub', 'GitHub|Github'],
  ['retool', 'Retool', 'Retool'],
  ['gusto', 'Gusto', 'Gusto'],
  ['affirm', 'Affirm', 'Affirm'],
  ['flexport', 'Flexport', 'Flexport'],
  ['yelp', 'Yelp', 'Yelp'],
  ['walmart', 'Walmart', 'Walmart'],
  ['revolut', 'Revolut', 'Revolut', 'United Kingdom'],
  ['n26', 'N26', 'N26', 'Germany'],
  ['rappi', 'Rappi', 'Rappi', 'Colombia'],
  ['delivery-hero', 'Delivery Hero', 'Delivery Hero', 'Germany'],
  ['cern', 'CERN', 'CERN'],
  ['lockheed-martin', 'Lockheed Martin', 'Lockheed(?: Martin)?'],
  ['zynga', 'Zynga', 'Zynga'],
  ['king', 'King (Candy Crush)', ''],
  ['applovin', 'AppLovin', 'AppLovin'],
  ['peak', 'Peak', 'Peak Games', 'Turkey'],
  ['dream-games', 'Dream Games', 'Dream Games', 'Turkey'],
  ['gram-games', 'Gram Games', 'Gram Games', 'Turkey'],
  ['good-job-games', 'Good Job Games', 'Good Job Games', 'Turkey'],
  ['rollic', 'Rollic', 'Rollic', 'Turkey'],
  ['codeway', 'Codeway', 'Codeway', 'Turkey'],
  ['ace-games', 'Ace Games', 'Ace Games', 'Turkey'],
  ['bigger-games', 'Bigger Games', 'Bigger Games', 'Turkey'],
  ['agave-games', 'Agave Games', 'Agave Games', 'Turkey'],
  ['fugo', 'Fugo', 'Fugo Games', 'Turkey'],
  ['yemeksepeti', 'Yemeksepeti', 'Yemek ?[Ss]epeti', 'Turkey'],
  ['trendyol', 'Trendyol', 'Trendyol', 'Turkey'],
  ['getir', 'Getir', 'Getir', 'Turkey'],
  ['hepsiburada', 'Hepsiburada', 'Hepsiburada', 'Turkey'],
  ['insider', 'Insider', '', 'Turkey'],
  ['iyzico', 'iyzico', '[iI]yzico', 'Turkey'],
  ['bitaksi', 'BiTaksi', 'BiTaksi', 'Turkey'],
  ['opsgenie', 'Opsgenie', 'Ops[Gg]enie', 'Turkey'],
  ['hazelcast', 'Hazelcast', 'Hazelcast', 'Turkey'],
  ['akbank', 'Akbank', 'Akbank', 'Turkey'],
  ['kuveyt-turk', 'Kuveyt Türk', 'Kuveyt ?T[uü]rk', 'Turkey'],
  ['ciceksepeti', 'Çiçeksepeti', '[CÇ]i[cç]ek ?[Ss]epeti', 'Turkey'],
  ['gittigidiyor', 'GittiGidiyor', 'Gitti[Gg]idiyor', 'Turkey'],
  ['markafoni', 'Markafoni', 'Markafoni', 'Turkey'],
  ['pozitron', 'Pozitron', 'Pozitron', 'Turkey'],
  ['foriba', 'Foriba', 'Foriba', 'Turkey'],
  ['ininal', 'ininal', '[iI]ninal', 'Turkey'],
  ['airties', 'AirTies', 'Air[Tt]ies', 'Turkey'],
  ['blutv', 'BluTV', 'BluTV', 'Turkey'],
  ['aselsan', 'ASELSAN', 'ASELSAN|Aselsan', 'Turkey'],
  ['bites', 'BİTES', 'B[İI]TES', 'Turkey'],
  ['tusas', 'TUSAŞ (Turkish Aerospace)', 'TUSA[SŞ]|Turkish Aerospace(?: Industries)?', 'Turkey'],
  ['fomo-games', 'Fomo Games', 'Fomo Games', 'Turkey'],
  ['zerosum-games', 'Zerosum Games', 'Zerosum Games', 'Turkey'],
  ['loop-games', 'Loop Games', 'Loop Games', 'Turkey'],
  ['ruby-games', 'Ruby Games', 'Ruby Games', 'Turkey'],
  ['app-samurai', 'App Samurai', 'App ?Samurai', 'Turkey'],
  ['vistek', 'Vistek', 'Vistek', 'Turkey'],
  ['mikro', 'Mikro Yazılım', 'Mikro Yaz[ıi]l[ıi]m', 'Turkey'],
  ['mikro-odeme', 'Mikro Ödeme (3pay)', 'Mikro [ÖO]deme|3pay', 'Turkey'],
  ['turkcell', 'Turkcell', 'Turkcell', 'Turkey'],
  ['garanti', 'Garanti BBVA', 'Garanti(?: BBVA| Bank(?:ası)?)', 'Turkey'],
  ['qnb-finansbank', 'QNB Finansbank', 'QNB Finansbank|Finansbank', 'Turkey'],
  ['multinet', 'Multinet', 'Multinet', 'Turkey'],
  ['euromessage', 'euro.message', '[Ee]uro\\.?[Mm]essage', 'Turkey'],
  ['crytek', 'Crytek', 'Crytek', 'Germany'],
  ['gorillas', 'Gorillas', '', 'Germany'],
  ['pepsico', 'PepsiCo', 'Pepsi[Cc]o'],
  ['udemy', 'Udemy', 'Udemy'],
  ['klarna', 'Klarna', 'Klarna', 'Sweden'],
  ['wolt', 'Wolt', 'Wolt', 'Finland'],
  ['wise', 'Wise', 'Transfer[Ww]ise|Wise', 'United Kingdom'],
  ['monzo', 'Monzo', 'Monzo', 'United Kingdom'],
  ['deliveroo', 'Deliveroo', 'Deliveroo', 'United Kingdom'],
  ['rocket-internet', 'Rocket Internet', 'Rocket Internet', 'Germany'],
  ['deutsche-bank', 'Deutsche Bank', 'Deutsche Bank', 'Germany'],
  ['sap', 'SAP', 'SAP', 'Germany'],
  ['bosch', 'Bosch', 'Bosch', 'Germany'],
  ['yandex', 'Yandex', 'Yandex'],
  ['careem', 'Careem', 'Careem', 'United Arab Emirates'],
  ['flipkart', 'Flipkart', 'Flipkart', 'India'],
  ['swiggy', 'Swiggy', 'Swiggy', 'India'],
  ['paytm', 'Paytm', 'Pay[Tt]m', 'India'],
  ['gojek', 'Gojek', 'Go-?[Jj]ek', 'Indonesia'],
  ['grab', 'Grab', 'Grab', 'Singapore'],
  ['nubank', 'Nubank', 'Nubank', 'Brazil'],
  ['alibaba', 'Alibaba', 'Alibaba'],
  ['tencent', 'Tencent', 'Tencent'],
  ['capital-one', 'Capital One', 'Capital One'],
  ['bank-of-america', 'Bank of America', 'Bank of America|BofA'],
  ['optiver', 'Optiver', 'Optiver'],
  ['jump-trading', 'Jump Trading', 'Jump Trading'],
  ['de-shaw', 'D. E. Shaw', 'D\\. ?E\\. ?Shaw|DE Shaw'],
  ['oliver-wyman', 'Oliver Wyman', 'Oliver Wyman'],
  ['duolingo', 'Duolingo', 'Duolingo'],
  ['intercom', 'Intercom', 'Intercom'],
  ['workday', 'Workday', 'Workday'],
  ['wework', 'WeWork', 'WeWork'],
  ['faire', 'Faire', 'Faire'],
  ['wayfair', 'Wayfair', 'Wayfair'],
  ['etsy', 'Etsy', 'Etsy'],
  ['groupon', 'Groupon', 'Groupon'],
  ['checkr', 'Checkr', 'Checkr'],
  ['opendoor', 'Opendoor', 'Opendoor'],
  ['carta', 'Carta', 'Carta'],
  ['chime', 'Chime', 'Chime'],
  ['quora', 'Quora', 'Quora'],
  ['box', 'Box', 'Box'],
  ['vercel', 'Vercel', 'Vercel'],
  ['airtable', 'Airtable', 'Airtable'],
  ['mixpanel', 'Mixpanel', 'Mixpanel'],
  ['optimizely', 'Optimizely', 'Optimizely'],
  ['disney', 'Disney', 'Disney'],
  ['ford', 'Ford', 'Ford'],
  ['ge', 'GE', 'GE|General Electric'],
  ['rivian', 'Rivian', 'Rivian'],
  ['nuro', 'Nuro', 'Nuro'],
  ['blue-origin', 'Blue Origin', 'Blue Origin'],
  ['boeing', 'Boeing', 'Boeing'],
  ['airbus', 'Airbus', 'Airbus'],
  ['raytheon', 'Raytheon', 'Raytheon'],
  ['relativity-space', 'Relativity Space', 'Relativity(?: Space)?'],
  ['rocket-lab', 'Rocket Lab', 'Rocket Lab'],
  ['astranis', 'Astranis', 'Astranis'],
  ['boom', 'Boom Supersonic', 'Boom(?: Supersonic)?'],
  ['skydio', 'Skydio', 'Skydio'],
  ['zipline', 'Zipline', 'Zipline'],
  ['zoox', 'Zoox', 'Zoox'],
  ['applied-intuition', 'Applied Intuition', 'Applied Intuition'],
  ['samsara', 'Samsara', 'Samsara'],
  ['verkada', 'Verkada', 'Verkada'],
  ['neuralink', 'Neuralink', 'Neuralink'],
  ['perplexity', 'Perplexity', 'Perplexity(?: AI)?'],
  ['replit', 'Replit', 'Replit'],
  ['supabase', 'Supabase', 'Supabase'],
  ['docker', 'Docker', 'Docker'],
  ['mongodb', 'MongoDB', 'MongoDB'],
  ['redis', 'Redis', 'Redis(?: Labs)?'],
  ['cockroach-labs', 'Cockroach Labs', 'Cockroach Labs|CockroachDB'],
  ['twilio', 'Twilio', 'Twilio|Segment'],
  ['mux', 'Mux', 'Mux'],
  ['zapier', 'Zapier', 'Zapier'],
  ['servicenow', 'ServiceNow', 'ServiceNow'],
  ['algolia', 'Algolia', 'Algolia'],
  ['pagerduty', 'PagerDuty', 'PagerDuty'],
  ['zoom', 'Zoom', 'Zoom'],
  ['intuit', 'Intuit', 'Intuit'],
  ['qualcomm', 'Qualcomm', 'Qualcomm'],
  ['amd', 'AMD', 'AMD'],
  ['siemens', 'Siemens', 'Siemens'],
  ['philips', 'Philips', 'Philips'],
  ['ericsson', 'Ericsson', 'Ericsson'],
  ['huawei', 'Huawei', 'Huawei'],
  ['rolls-royce', 'Rolls-Royce', 'Rolls[- ]Royce'],
  ['bmw', 'BMW', 'BMW(?: Group)?'],
  ['volkswagen', 'Volkswagen', 'Volkswagen|VW'],
  ['unilever', 'Unilever', 'Unilever'],
  ['procter-gamble', 'Procter & Gamble', 'P&G|Procter (?:&|and) Gamble'],
  ['eli-lilly', 'Eli Lilly', 'Eli Lilly'],
  ['pfizer', 'Pfizer', 'Pfizer'],
  ['roche', 'Roche', 'Roche'],
  ['bayer', 'Bayer', 'Bayer'],
  ['sanofi', 'Sanofi', 'Sanofi'],
  ['hsbc', 'HSBC', 'HSBC'],
  ['credit-suisse', 'Credit Suisse', 'Credit Suisse'],
  ['wells-fargo', 'Wells Fargo', 'Wells Fargo'],
  ['merrill-lynch', 'Merrill Lynch', 'Merrill(?: Lynch)?'],
  ['american-express', 'American Express', 'American Express|Amex'],
  ['bridgewater', 'Bridgewater', 'Bridgewater(?: Associates)?'],
  ['point72', 'Point72', 'Point72'],
  ['addepar', 'Addepar', 'Addepar'],
  ['quantumblack', 'QuantumBlack', 'QuantumBlack|Quantum Black'],
  ['mercury', 'Mercury', 'Mercury(?! Systems)'],
  ['sofi', 'SoFi', 'SoFi'],
  ['wealthfront', 'Wealthfront', 'Wealthfront'],
  ['modern-treasury', 'Modern Treasury', 'Modern Treasury'],
  ['angellist', 'AngelList', 'Angel ?[Ll]ist'],
  ['deel', 'Deel', 'Deel'],
  ['lattice', 'Lattice', 'Lattice'],
  ['ironclad', 'Ironclad', 'Ironclad'],
  ['clipboard-health', 'Clipboard Health', 'Clipboard Health'],
  ['podium', 'Podium', 'Podium'],
  ['plangrid', 'PlanGrid', 'PlanGrid'],
  ['moveworks', 'Moveworks', 'Moveworks'],
  ['triplebyte', 'Triplebyte', 'Triplebyte'],
  ['oscar-health', 'Oscar Health', 'Oscar Health'],
  ['discord', 'Discord', 'Discord'],
  ['nextdoor', 'Nextdoor', 'Nextdoor'],
  ['strava', 'Strava', 'Strava'],
  ['patreon', 'Patreon', 'Patreon'],
  ['foursquare', 'Foursquare', 'Foursquare'],
  ['eventbrite', 'Eventbrite', 'Eventbrite'],
  ['thumbtack', 'Thumbtack', 'Thumbtack'],
  ['epic-games', 'Epic Games', 'Epic Games'],
  ['unity', 'Unity', 'Unity(?: Technologies)?'],
  ['niantic', 'Niantic', 'Niantic'],
  ['hopper', 'Hopper', '(?<!Grace )Hopper'],
  ['convoy', 'Convoy', 'Convoy'],
  ['gopuff', 'Gopuff', '[Gg]o[Pp]uff'],
  ['canva', 'Canva', 'Canva', 'Australia'],
  ['paystack', 'Paystack', 'Paystack', 'Nigeria'],
  ['sumup', 'SumUp', 'SumUp', 'Germany'],
  ['gocardless', 'GoCardless', 'GoCardless', 'United Kingdom'],
  ['skyscanner', 'Skyscanner', 'Skyscanner', 'United Kingdom'],
  ['blockchain-com', 'Blockchain.com', 'Blockchain\\.com', 'United Kingdom'],
  ['instadeep', 'InstaDeep', 'InstaDeep', 'United Kingdom'],
  ['wealthsimple', 'Wealthsimple', 'Wealthsimple', 'Canada'],
  ['rakuten', 'Rakuten', 'Rakuten', 'Japan'],
  ['didi', 'DiDi', 'Di[Dd]i(?: Chuxing)?'],
  ['olx', 'OLX', 'OLX'],
].map(([slug, name, written, country]) => ({ slug, name, country, re: !written ? null : new RegExp(`(?<![\\w.&]|\\bNot )(?<!(?<!\\b[Ee][Xx])-)(?:${written})(?![\\w-]|\\.(?:com|org|io|ai)\\b|['’]s?\\s+(?:founders?|investors?|former|competitors?)|\\s(?:for|of)\\s(?!\\d))`, 'g') }));

// Between "at" and the name stand only other names, places and joining words:
// "at Convoy, Google and Stripe", "at companies like Tesla".
const LIST = "(?:\\s|,|/|&|\\+|\\band\\b|\\bthen\\b|\\bboth\\b|\\bthe\\b|\\ba\\b|\\blater\\b|\\bbig\\b|\\btech\\b|\\bglobal\\b|\\bsome of\\b|\\bother\\b|\\bseveral\\b|\\b(?:biggest|largest|leading|major|best|interesting)\\b|\\b[Ww]orld['’]s\\b|\\bwell-known\\b|\\btop\\b|\\b(?:companies|firms|startups|places|orgs|giants|names)\\b|\\bsuch as\\b|\\blike\\b|\\bincluding\\b|\\([^()]{0,60}\\)|\\b[A-Z0-9][\\w.'’&+-]*)*";
const ANCHOR = new RegExp("(?:\\b(?:at|(?:work(?:ed|ing)|experience|roles?|career|engineer|member|years)\\b[^.;]{0,60}\\b(?:companies|startups|firms|organi[sz]ations|places|corporations|employers)\\b[^.;,]{0,40},?\\s(?:such as|like|including|ranging from|namely|from)|from working at|joined|left|worked (?:for|with)|working for|stints? (?:at|with|in)|years? (?:with|in)|career (?:at|with)|coming (?:most recently )?from|moved to|moving to|(?:to|before) join(?:ing)?|went to work (?:at|for)|(?:[Cc]onsultant|[Ee]ngineer|[Mm]anager|[Dd]esigner|[Dd]eveloper|[Aa]nalyst|[Ss]cientist|[Rr]esearcher|[Bb]anker|[Tt]rader|[Dd]irector|PM|SWE) (?:for|with|in)|(?:[Hh]ead|[Dd]irector|VP) of (?:[\\w&-]+ ){1,4}(?:for|in))\\b|@\\s?|\\b[Ee]x[-–:. ]+(?:@\\s?)?|\\b[Ff]ormer(?:ly)?(?: at)?:?|\\b[Pp]rev(?:iously)?\\b\\.?:?(?: at| with)?|\\b[Aa]lum(?:ni)? of|\\bfmr\\.?)" + LIST + '$');
// "Ex-Google": also behind the name. "Google alum", "Palantir (2016-2019)".
const AFTER = /^\s?(?:alum(?:ni|nus|na)?\b|veteran\b|\((?:19|20)\d\d|engineer\b|PM\b|SWE\b|[Cc]onsultant\b|[Bb]anker\b|[Aa]lum(?:ni|s)?\b|employee\b)/;
// "At Lyft, I built testing tools."
const DID = /^(?: \([^)]*\))?,? (?:I|he|she|they|we|[A-Z][a-z]+) (?:also )?(?:led|built|worked|spent|was|drove|helped|launched|managed|ran|created|designed|owned|scaled|grew|focused|developed|co-led)\b/;

// The same words in a sentence that means something else.
const NOT = /\b(?:customers?(?![- ](?:success|support|experience|engineer\w*|facing|service|care|operations|development|insights|growth|solutions|obsess\w+))|clients?|sold (?:\S+ ){0,6}to|selling (?:\S+ ){0,3}to|acqui(?:red|hired|sition|hire)|bought by|exit(?:ed)? to|investors?|invest(?:ed|ing)|backed|funded by|raised|partner(?:ed|ing|s|ships?)? with|compet\w+|budget for|consult(?:ed|ing)? (?:for|with)|contract(?:ed|ing) (?:for|with)|built for|advis(?:ed|or|ing)|sponsored|featured|award|grant from|scholar\w*|fellow\w*|hackathon|saved|ecosystem|integrat\w+|spoke|speaker|talks? at|present(?:ed|ing) at|recruit\w+|adopted|founders? of|(?:for|to|work(?:ed|ing)? with) (?:\w+ ){0,3}(?:companies|startups|brands|organi[sz]ations) (?:like|such as|including)|programs? at|accelerat\w+|bypassed|in use)\b|founder[\w/&, -]{0,12}(?:@|\bat)\s*$/i;
// These mean something else even right behind a job: "turned down SWE at Palantir", "used by teams at Stripe".
const NEVER = /\b(?:turn(?:ed|ing) down|reject(?:ed|ing)|declin(?:ed|ing)|offers? (?:from|at)|incoming|users? at|used (?:by|at)|deployed at|(?<!\b(?:led|lead|leading|manag\w+|ran|running|built|building|scal\w+|grew|joined|on|across|of|in|various|head\w*|oversaw)\b[^.;]{0,60})teams at)\b/i;
// About customers or pupils, however long the list of names behind it is.
const THEIRS = /\b(?:trusted by|worked with (?:companies|clients|brands|customers)|installed|(?:get|got|find|land(?:ed)?) jobs)\b/i;
// Works there now: joined after the startup, or never left. "(now Meta)" and "now part of" are about the company.
const NOW = /\b(?:currently|current|(?<!\bbuy )now|presently)\b(?! (?:part of|owned by|called|known))/i;
const PAST = /\b(?:ex\b|former|formerly|prev|previous|previously|prior|before|past|earlier|used to|alum\w*|after|was|were|spent|led|built|left|ran|grew|did|held|wrote|began|stints?|\w+ed)\b/i;
// The last "ex-" or "former": what stands before it ("Co-founder of Acme") says nothing about the job behind it.
const EX = /(?:^|[\s,(|&@+])(?:[Ee]x[- @]|[Ff]ormer(?:ly)?\b)(?!.*(?:^|[\s,(|&@+])(?:[Ee]x[- @]|[Ff]ormer(?:ly)?\b))/;
const EARLY = /\b(?:start(?:ed|ing)?|began|beginning) (?:my|his|her|their)\b[^.]{0,25}\bcareer\b|\bfirst job\b|\b(?:out of|after) (?:college|school|university|graduat\w+)\b/i;
const FOUNDED = '(?:co-?)?found(?:ing|ed)?|start(?:ing|ed)?(?! (?:as|out|my|his|her|their)\\b)|creat(?:ing|ed)|launch(?:ing|ed)|build(?:ing)?|entrepreneur\\w*|enroll\\w*|YC';

// A startup that was sold or closed leaves its founder free to take a job: "AI at
// Stripe" may be where they went, not where they came from. There, the job counts
// only if the words put it before the startup.
function cameFirst(bio, line, at, startup, year) {
  const own = startup ? startup.replace(/ \(.*/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '(?!)';
  if (EARLY.test(line) || new RegExp(`\\b(?:before|prior to|following|leaving|left|quit)\\b[^.;]{0,90}\\b(?:${FOUNDED}|${own})(?!\\w)`, 'i').test(line)) return true;
  if (year >= 2021 && PAST.test(line)) return true; // the line was written when the startup began
  // "Co-founder of Acme, ex-Stripe": the startup is the title, the job comes behind it.
  const all = cleaned(bio), name = all.search(new RegExp(`(?<!\\w)${own}(?!\\w)`)), job = all.indexOf(line) + at;
  return name >= 0 && name < job && !/\b(?:ex|former\w*|prev\w*|past|earlier|sold|(?:co-?)?founded|started)\b[^.]{0,40}$/i.test(all.slice(0, name)) && PAST.test(all.slice(name, job).replace(/\bfounded\b/gi, ''));
}
const INTERN = /\bintern(?:ed|s|ing|ship|ships)?\b|\bco-op\b|\bin high school\b/i;
// The words that say what the job was: whatever stands before them is about something else.
const JOB = /\b(?:engineer(?:ing)?|manager|PM|SWE|MLE|TPM|scientist|researcher|designer|analyst|director|[Hh]ead|VP|developer|associate|consultant|banker|trader|quant|roles?|positions?|worked|[Ii]ntern(?:ed|ing|ships?)?|co-op)\b/g;
const lastOf = (re, s) => { let at = -1; for (const m of s.matchAll(re)) at = m.index; return at; };

const cleaned = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const plain = (s) => cleaned(s).toLowerCase().replace(/[^a-z0-9]/g, '');
// Sentences, lines and the bars of "CEO @ Acme | ex-Stripe". "Sr." and "Prev." don't end one.
const sentences = (bio) => String(bio || '').split(/\n+|\s[|•·]\s|(?<=[^\s.]{3}[.!?])(?<!\b(?:Prev|prev|Sr|Jr|Dr|Inc|Ltd|fmr|vs|etc)\.)\s+(?=[A-Z0-9@"'(])/).map(cleaned).filter(Boolean);

// The words around the name, as proof.
function quote(line, m) {
  const from = Math.max(0, m.index - 90), to = m.index + m[0].length + 60;
  return `${from ? '…' : ''}${line.slice(from ? line.indexOf(' ', from) + 1 : 0, to >= line.length ? undefined : line.lastIndexOf(' ', to))}${to >= line.length ? '' : '…'}`;
}

// What a person read in the same bio: `job` adds a place, `no` takes it out, `later` means
// they went there after the startup. A place the bio no longer names is left alone.
function mend(read, bio, fix) {
  if (!fix) return read;
  const has = (k, slug) => (fix[k] || []).includes(slug);
  const out = read.filter((a) => !has('no', a.slug)).map((a) => (has('intern', a.slug) ? { slug: a.slug, said: a.said, intern: true } : has('later', a.slug) ? { slug: a.slug, said: a.said, unsure: true } : a));
  for (const slug of fix.job || []) {
    const i = out.findIndex((a) => a.slug === slug), { re } = PLACES.find((p) => p.slug === slug);
    if (i >= 0 && !out[i].intern && !out[i].unsure) continue;
    for (const line of sentences(bio)) {
      const m = [...line.matchAll(re)][0];
      if (!m) continue;
      if (i >= 0) out.splice(i, 1);
      out.push({ slug, said: quote(line, m) });
      break;
    }
  }
  return out;
}

// [{ slug, said, intern, unsure }] for one founder's line about himself or herself.
// `unsure`: they work or worked there, but the words do not put it before the startup.
function workedAt(bio, startup = '', { gone = false, year = 0 } = {}) {
  const out = new Map();
  for (const line of sentences(bio)) {
    for (const { slug, name, re } of PLACES) {
      if (!re) continue;
      if (out.has(slug) && !out.get(slug).intern && !out.get(slug).unsure) continue;
      if (startup && [plain(name), slug].includes(plain(startup))) continue; // the startup itself
      for (const m of line.matchAll(re)) {
        const before = line.slice(0, m.index), after = line.slice(m.index + m[0].length);
        if (!ANCHOR.test(before) && !AFTER.test(after) && !(/^At $/.test(before) && DID.test(after))) continue;
        // Only the part of the sentence this name stands in: "sold to X; before that at Y".
        const part = before.slice(Math.max(before.lastIndexOf(';'), before.lastIndexOf(' where '), before.search(/\b(?:[Bb]efore that|[Pp]rev(?:iously)?|[Pp]rior to|[Ee]arlier)\b(?!.*\b(?:[Bb]efore that|[Pp]rev(?:iously)?|[Pp]rior to|[Ee]arlier)\b)/), before.search(EX), 0));
        if (NEVER.test(part.slice(-110)) || NOT.test(part.slice(Math.max(part.length - 110, lastOf(JOB, part), 0))) || THEIRS.test(part) || /^\s?(?:customers?|founders?|investors?|backed|fellow|scholar|for startups|ventures\b|acquired (?!by)|(?:\S+ ){0,2}(?:hackathon|competition|accelerator|award|challenge|cup)\b|i\/o\b)/i.test(after) || /^\s?creator\b/i.test(after)) continue;
        // "Interned on graphics at NVIDIA, Epic Games and Apple": the last word about the job counts for the whole list.
        const jobs = before.replace(/\([^()]*\)/g, ' '), title = lastOf(JOB, jobs);
        const intern = (title >= 0 && !jobs.slice(title).includes(';') && INTERN.test(jobs.slice(title, title + 12))) || /^[^,;.]{0,40}\bintern\b/i.test(after) || INTERN.test(part.slice(-70)) || /^\s?(?:[-–:]\s?)?(?:\([^)]*)?intern/i.test(after);
        if (out.has(slug) && intern && !out.get(slug).unsure) continue;
        const last = [...before.matchAll(/\b(?:previously|prior|before|earlier|former(?:ly)?|ex|prev|past)\b/gi)].pop();
        const now = NOW.test(before.replace(/\(now [^)]*\)/gi, '').slice(-110)) && !(last && NOW.test(before.slice(0, last.index)) && !NOW.test(before.slice(last.index).replace(/\(now [^)]*\)/gi, '')));
        const unsure = !intern && (now || /^[^.;|(]{0,40}\((?:(?:19|20)\d\d\s?[-–]\s?)?(?:current|now\)|present)/i.test(after) || (gone && !cameFirst(bio, line, m.index, startup, year)));
        if (out.has(slug) && unsure) continue;
        out.set(slug, { slug, said: quote(line, m), ...(intern ? { intern: true } : {}), ...(unsure ? { unsure: true } : {}) });
        if (!unsure) break;
      }
    }
  }
  return [...out.values()];
}

const short = (s) => { const t = cleaned(s); return t.length <= 130 ? t : `${t.slice(0, t.lastIndexOf(' ', 128))}…`; };
// Not to be invested in any more: sold, on the stock market, or closed.
const over = (c) => (c.status === 'inactive' ? 'Closed' : c.status === 'public' ? 'Public' : c.status === 'acquired' || c.isExit ? 'Acquired' : '');

// Somebody with two startups is one founder: the newest first, the others behind it.
function onePerPerson(people) {
  const by = new Map();
  for (const p of people) {
    // From the news the name has to do: two articles mean the same person by it.
    const key = p.linkedin ? plain(p.linkedin.replace(/^.*\/in\//i, '')) : `${plain(p.name)}|${p.by ? 'news' : p.id}`;
    const first = by.get(key);
    if (!first) { by.set(key, p); continue; }
    const same = (x) => (x.id && p.id ? x.id === p.id : plain(x.startup) === plain(p.startup));
    if (!same(first) && !(first.also || []).some(same)) (first.also ||= []).push({ ...(p.id ? { id: p.id } : {}), startup: p.startup, year: p.year, ...(!p.id && p.website ? { website: p.website } : {}) });
    for (const a of p.at) {
      const i = first.at.findIndex((x) => x.slug === a.slug);
      if (i < 0) first.at.push(a);
      else if ((first.at[i].intern && !a.intern) || (first.at[i].team && !a.team)) first.at[i] = a;
    }
    for (const a of p.later || []) if (!(first.later || []).some((x) => x.slug === a.slug)) (first.later ||= []).push(a);
  }
  // Their own earlier startup is no place they worked at.
  for (const p of by.values()) if (p.later) { p.later = p.later.filter((a) => !p.at.some((x) => x.slug === a.slug)); if (!p.later.length) delete p.later; }
  return [...by.values()].map((p) => (p.also ? { ...p, at: p.at.filter((a) => !p.also.some((x) => plain(x.startup) === a.slug)) } : p)).filter((p) => p.at.length || p.later);
}

const newest = (rounds) => (rounds || []).filter((r) => r.date).sort((a, b) => (a.date < b.date ? 1 : -1));
// The last round we know, and what became of the startup: for a first look.
function facts(c, rounds) {
  const last = newest(rounds)[0];
  return {
    ...(c && c.website ? { website: c.website } : {}),
    ...(c && c.teamSize ? { size: Number(c.teamSize) } : {}),
    ...(c && c.isHiring && !over(c) ? { hiring: true } : {}),
    ...(c && c.raiseSoon && !over(c) ? { soon: true } : {}),
    ...(last ? { round: { date: last.date, ...(last.stage ? { stage: last.stage } : {}), ...(last.amountEur ? { eur: last.amountEur } : {}), ...(last.url ? { url: last.url } : {}) } } : {}),
  };
}

const fold = (s) => cleaned(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');

// One that everybody knows: worth a billion, or on a stock exchange.
const isTop = (c) => Boolean(c && over(c) !== 'Closed' && (c.isUnicorn || over(c) === 'Public'));

// Founders from the news, one line for each. `team`: the article says it of the
// founders together, not of this one.
function fromNews(companies, funding, press, sites = new Map()) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  // A Turkish startup without an id here: its own record, by name.
  const turkish = new Map(companies.filter((c) => c.country === 'Turkey' && c.source === 'turkeyraised').map((c) => [fold(c.name), c]));
  const out = [];
  for (const s of press.startups) {
    const c = s.id ? byId.get(s.id) : s.country === 'Turkey' ? turkish.get(fold(s.startup)) : null;
    const rounds = c && c.rounds && c.rounds.length ? c.rounds : funding.filter((r) => fold(r.company) === fold(s.funding || s.startup) && (!r.country || r.country === s.country));
    const row = { ...(s.top || isTop(c) ? { top: true } : {}), startup: c ? c.name : s.startup, ...(c ? { id: c.id } : {}), what: s.what, year: s.year || null, ...(s.country ? { country: s.country } : {}), ...((c && over(c)) || s.over ? { over: (c && over(c)) || s.over } : {}) };
    const more = { ...facts({ ...(c || {}), website: s.website || (c && c.website) || (s.country === 'Turkey' && sites.get(fold(s.funding || s.startup))) }, rounds), by: { name: s.source, url: s.url } };
    const known = c ? c.founders || [] : [];
    const team = (Array.isArray(s.team) ? s.team : s.team ? known.map((f) => f.name) : []).map((name) => ({ name, team: true }));
    for (const p of [...(s.people || []), ...team]) {
      const f = known.find((x) => fold(x.name) === fold(p.name));
      out.push({ name: p.name, ...(f && f.linkedin ? { linkedin: f.linkedin } : {}), ...row, at: (p.at || s.at).map((slug) => ({ slug, said: p.said || s.said, ...(p.team ? { team: true } : {}) })), ...more, ...(p.url ? { by: { name: p.source, url: p.url } } : {}) });
    }
  }
  return out;
}

// The same articles name founders and countries of startups whose portfolio doesn't.
function applyNews(companies, press = PRESS) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  for (const s of press.startups) {
    const first = s.id && byId.get(s.id);
    if (!first) continue;
    for (const c of [first, ...(first.sameAs || []).map((id) => byId.get(id)).filter(Boolean)]) {
      if (!c.country && s.country) { c.country = s.country; c.countryVia = 'news'; }
      if (!(c.founders || []).length && c.source !== 'yc' && (s.people || []).length) { c.founders = (s.founders || s.people.map((p) => p.name)).map((name) => ({ name, role: 'Founder', linkedin: '' })); c.foundersVia = 'news'; }
    }
  }
  return companies;
}

// Enough to act on: what the startup does, since when, where, and a page about the
// founder. The page shows only these; the others stay in the file, marked `thin`.
const isFull = (p) => Boolean(p.at.length && p.what && p.year && p.country && (p.linkedin || p.by));

// Everybody of whom it is known, newest startups first.
function alumni(companies, { funding = [], press = { startups: [], places: {} }, sites } = {}) {
  const found = fromNews(companies, funding, press, sites);
  const seen = new Set();
  let read = 0;
  for (const c of companies) {
    if (c.foundersFrom) continue; // founders repeated from the startup’s other record; `seen` catches the rest
    for (const f of c.founders || []) {
      if (!f.bio) continue;
      const key = `${plain(f.name)}|${plain(c.name)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      read++;
      const read1 = mend(workedAt(f.bio, c.name, { gone: ['Closed', 'Acquired'].includes(over(c)), year: Number(c.year) || 0 }), f.bio, FIXES.get(`${c.id}|${f.name}`));
      const at = read1.filter((a) => !a.unsure), later = read1.filter((a) => a.unsure).map(({ slug, said }) => ({ slug, said }));
      if (read1.length) found.push({ ...(isTop(c) ? { top: true } : {}), name: f.name, ...(f.linkedin ? { linkedin: f.linkedin } : {}), id: c.id, startup: c.name, what: short(c.description), year: Number(c.year) || null, ...(c.country ? { country: c.country } : {}), ...(over(c) ? { over: over(c) } : {}), at, ...(later.length ? { later } : {}), ...facts(c, c.rounds) });
    }
  }
  found.sort((a, b) => (b.year || 0) - (a.year || 0) || (a.startup < b.startup ? -1 : a.startup > b.startup ? 1 : 0));
  // Before a person's startups become one line: SpaceX came from PayPal, not from OpenAI.
  const best = new Map();
  for (const p of found.filter((x) => x.top && isFull(x))) {
    for (const { slug } of p.at.filter((a) => !a.intern)) {
      if (!best.has(slug)) best.set(slug, []);
      const same = best.get(slug).find((x) => plain(x.startup) === plain(p.startup));
      if (same) { if (!same.who.includes(p.name)) same.who.push(p.name); }
      else best.get(slug).push({ startup: p.startup, year: p.year, ...(p.id ? { id: p.id } : { website: p.website }), who: [p.name] });
    }
  }
  const everybody = onePerPerson(found.map(({ top, ...p }) => p)).map((p) => (isFull(p) ? p : { ...p, thin: true })), people = everybody.filter((p) => !p.thin);
  const places = PLACES.map(({ slug, name, country }) => {
    const from = (test) => people.filter((p) => p.at.some((x) => x.slug === slug && test(x)));
    const them = from((x) => !x.intern), startups = new Map(them.map((p) => [p.id || plain(p.startup), p]));
    const said = press.places[slug] || {};
    return {
      slug, name, ...(country ? { country } : {}),
      founders: them.length, startups: startups.size, interns: from((x) => x.intern).length,
      hiring: [...startups.values()].filter((p) => p.hiring).length, over: [...startups.values()].filter((p) => p.over).length,
      ...(best.has(slug) ? { known: best.get(slug).sort((a, b) => a.year - b.year).slice(0, 6) } : {}),
      ...(said.about ? { about: said.about, source: said.source, url: said.url } : {}),
    };
  }).filter((p) => p.founders).sort((a, b) => b.founders - a.founders || (a.name < b.name ? -1 : 1));
  return { read, places, people: everybody };
}

// `past`, `raisers`: the older rounds of Turkish startups and their websites, by name (src/turkey.js).
function writeAlumni(dir, companies, funding = [], { past = [], raisers = {} } = {}) {
  const sites = new Map(Object.values(raisers).filter((r) => r.site).map((r) => [fold(r.name), r.site]));
  const data = alumni(companies, { funding: [...funding, ...past.filter((r) => r.country === 'Turkey')], press: PRESS, sites });
  const text = `{"read":${data.read},\n"places":${JSON.stringify(data.places)},\n"people":[\n${data.people.map((p) => JSON.stringify(p)).join(',\n')}\n]}\n`;
  fs.writeFileSync(path.join(dir, 'alumni.json'), text);
  // The search box needs only the names: 6 KB instead of a megabyte.
  fs.writeFileSync(path.join(dir, 'alumni-names.json'), `[\n${data.places.map((p) => JSON.stringify([p.slug, p.name, p.founders, ...(p.country ? [p.country] : [])])).join(',\n')}\n]\n`);
  return data;
}

module.exports = { workedAt, mend, alumni, applyNews, writeAlumni, PLACES };
