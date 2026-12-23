// One investor, written in several ways. Each line was looked at by hand: the
// same countries, the same kind of rounds, never both in one round. Names that
// only look alike stay apart: ACT Venture Partners (Turkey) and Act Venture
// Capital (Ireland), Kindred Capital and Kindred Ventures, Iris and IRIS, a bank
// and its venture arm (EQT, Citi, KfW, Salesforce).

// The same name with or without "Ventures", "VC", "Capital", "Partners"…
const SAME = `kima mercia plugandplay 360 heartfelt haatch projecta firstpick redstone vento sequoia pointnine elaia earlybird inovo lightspeed capnamic
cambridgeenterprise natwest ascension axon caesar frontline fortino base10 bonsai primo axeleo eoniq inventure episode1 firstmomentum imecistart xdeck
moonfire ngl shilling techshop azimut dstglobal faraday goldeneggcheck innovationquarter maxis newfund abacnest blackwood encomenda expeditions firstmark kaya
backed blueyard bynd graduateentrepreneur push skyfall sondo techstart masia trind armilar dozen launchub merantix profounders gradient icos mandg
otium pact qbic zinc farvatn gi21 sebgreentech zeroprime ff 1818 cocoa hetch repeat starquest`.split(/\s+/);

// Public funds and firms with a short name, a long one and a translated one.
// Read against the name in small letters without accents.
const KNOWN_AS = [
  [/\beifo\b|^(the )?export and investment fund of denmark/, 'eifo'],
  [/^bpi$/, 'bpifrance'], // all of its rounds are French; "(BPI)" can also be Burda's fund
  [/\(bom\)|^bom\b|^brabant development agency|^brabantse ontwikkelings/, 'bom'],
  [/^bgf$|^business growth fund/, 'bgf'],
  [/^nea\b|^new enterprise associates/, 'nea'],
  [/^tesi\b|^finnish industry investment/, 'tesi'],
  [/\benisa\b/, 'enisa'],
  [/\bsprin-?d\b|^(the )?(german )?federal agency for (disruptive|breakthrough) innovation/, 'sprind'],
  [/\bsett\b|^(the )?spanish society for technological transformation/, 'sett'],
  [/^institut catala de finances|^icf$/, 'icf'],
  [/\btgfs\b|^technologie ?grunderfonds sachsen/, 'tgfs'],
  [/\bbmh\b|^beteiligungs-? ?management(gesellschaft)? hessen/, 'bmh'],
  [/\bdtcf\b|^(the )?deep ?tech (&|and) climate (fonds|fund)/, 'dtcf'],
  [/^techvision (fund|fonds)/, 'techvisionfund'],
  [/^gv\b|^google ventures/, 'gv'],
  [/\bapx\b/, 'heartfelt'], // renamed in 2023
  [/^(dvh|dieter von holtzbrinck) ventures/, 'dvhventures'],
  [/^yc$/, 'ycombinator'],
  [/^foresight( group)?$/, 'foresightgroup'], // not Foresight Ventures, the crypto fund
  [/^triple ?point( ventures)?$/, 'triplepoint'], // not TriplePoint Capital, the US lender
  [/^curiosity( vc)?$/, 'curiosityvc'],
  [/^alumni ventures( group)?$/, 'alumniventures'],
  [/^macquarie capital( venture capital)?$/, 'macquariecapital'],
  [/^(energy transition fund rotterdam|rotterdam energy transition fund)/, 'energytransitionfundrotterdam'],
];

module.exports = { SAME: new Set(SAME), KNOWN_AS };
