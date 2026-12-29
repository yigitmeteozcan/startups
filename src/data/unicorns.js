// Cross-source unicorn detection. Only the Techstars source exposes a $1B+
// flag, so the "unicorns" view was Techstars-only. Here we maintain a curated
// set of well-known unicorn/decacorn domains and flag any company (from any
// source) whose website matches. This is high-precision but not exhaustive —
// add domains here to extend coverage. Native source flags still apply on top.

const DOMAINS = new Set(
  [
    // Fintech
    'stripe.com', 'coinbase.com', 'brex.com', 'ramp.com', 'plaid.com', 'chime.com',
    'gusto.com', 'deel.com', 'rippling.com', 'mercury.com', 'razorpay.com', 'cred.club',
    'revolut.com', 'n26.com', 'monzo.com', 'klarna.com', 'wise.com', 'checkout.com',
    'gocardless.com', 'airwallex.com', 'nubank.com.br', 'nubank.com', 'ramp.com',
    'moderntreasury.com', 'pipe.com', 'bolt.com',
    'creditkarma.com', 'sofi.com', 'affirm.com', 'marqeta.com', 'flutterwave.com',
    // Dev tools / infra / data
    'gitlab.com', 'github.com', 'hashicorp.com', 'databricks.com', 'snowflake.com',
    'confluent.io', 'cockroachlabs.com', 'fivetran.com', 'dbt.com', 'getdbt.com',
    'temporal.io', 'render.com', 'vercel.com', 'netlify.com', 'planetscale.com',
    'supabase.com', 'retool.com', 'airbyte.com', 'grafana.com', 'postman.com',
    'sourcegraph.com', 'replit.com', 'docker.com', 'digitalocean.com', 'segment.com',
    'amplitude.com', 'mixpanel.com', 'launchdarkly.com', 'pagerduty.com',
    // AI
    'openai.com', 'anthropic.com', 'scale.com', 'huggingface.co', 'cohere.com',
    'mistral.ai', 'perplexity.ai', 'glean.com', 'jasper.ai', 'runwayml.com',
    'character.ai', 'together.ai', 'cerebras.net', 'adept.ai', 'imbue.com',
    // SaaS / productivity / collaboration
    'notion.so', 'airtable.com', 'figma.com', 'canva.com', 'miro.com', 'loom.com',
    'calendly.com', 'monday.com', 'asana.com', 'intercom.com', 'gong.io', 'lattice.com',
    'webflow.com', 'zapier.com', 'clickup.com', 'grammarly.com', 'discord.com',
    'twilio.com', 'sendbird.com', 'whatnot.com', 'gametime.co',
    // Marketplaces / commerce / consumer
    'airbnb.com', 'doordash.com', 'instacart.com', 'faire.com', 'gopuff.com',
    'getir.com', 'gorillas.io', 'grab.com', 'gojek.com', 'bukalapak.com', 'flipkart.com',
    'meesho.com', 'swiggy.com', 'zomato.com', 'ola.com', 'olacabs.com', 'rappi.com',
    'kavak.com', 'gympass.com', 'wildlifestudios.com', 'therealreal.com', 'reddit.com',
    'discord.com', 'whatnot.com', 'allbirds.com', 'glossier.com',
    'faire.com', 'shippo.com', 'flexport.com', 'convoy.com', 'shipbob.com',
    // Health / bio
    'rocompany.com', 'ro.co', 'cedar.com', 'devoted.com', 'cityblock.com',
    'commure.com', 'benchling.com', 'tempus.com', 'hingehealth.com', 'cerebral.com',
    // Security
    '1password.com', 'snyk.io', 'wiz.io', 'abnormalsecurity.com', 'material.security',
    'vanta.com', 'drata.com', 'socure.com', 'checkr.com',
    // Accelerator companies that passed $1B in a round, a sale or on the stock market
    'algolia.com', 'front.com', 'ironcladapp.com', 'podium.com', 'people.ai', 'gem.com', 'pave.com',
    'ziphq.com', 'posthog.com', 'go1.com', 'talkdesk.com', 'lucid.co', 'sift.com', 'veriff.com',
    'snapdocs.com', 'zenefits.com', 'humaninterest.com', 'smartasset.com', 'newfront.com', 'bird.com',
    'kalshi.com', 'tryjeeves.com', 'groww.in', 'xendit.co', 'ajaib.co.id', 'wave.com', 'opensea.io',
    'legora.com', 'lovable.dev', 'decagon.ai', 'happyrobot.ai', 'standard.ai', 'mashgin.com',
    'clipboardworks.com', 'flocksafety.com', 'equipmentshare.com', 'nowports.com', 'zeptonow.com',
    'goatgroup.com', 'grubmarket.com', 'carousell.sg', 'carousell.com', 'udemy.com', 'getcruise.com',
    'matterport.com', 'embarktrucks.com', 'relativityspace.com', 'astranis.com', 'boomsupersonic.com',
    'helionenergy.com', 'oklo.com', 'rigetti.com', 'geckorobotics.com', 'formlabs.com', 'solugen.com',
    'ginkgobioworks.com', 'billiontoone.com', 'athelas.com', 'opentrons.com', 'upsidefoods.com',
    'perfectdayfoods.com', 'notco.ai',
    // $1B+ valuation reported in the press linked from their YC page (data/news.json)
    'modelml.com', 'tractian.com', 'blacksmith.sh', 'corgi.com', 'hubble.com', 'anglehealth.com',
    'afterquery.com', 'emergent.sh', 'goradar.com', 'exa.ai', 'slash.com', 'eightsleep.com',
    'onebrief.com', 'hightouch.com', 'speak.com', 'apollo.io', 'vendr.com', 'captivateiq.com',
    'papa.com', 'truepill.com', 'outschool.com', 'prometheusfuels.com',
    // Turkey's: valued at $1B+ in a round, a sale or on the stock exchange (Papara 2023, Loom Games and HubX 2026)
    'trendyol.com', 'hepsiburada.com', 'dreamgames.com', 'useinsider.com', 'peakgames.net', 'papara.com', 'hubx.co',
    // Other notable
    'rappi.com', 'truebill.com', 'mux.com',
  ].map((d) => d.toLowerCase())
);

function domainOf(website) {
  if (!website) return '';
  try {
    const u = website.startsWith('http') ? website : `https://${website}`;
    return new URL(u).hostname.replace(/^www\./, '').toLowerCase();
  } catch (_) {
    return '';
  }
}

function isKnownUnicorn(website) {
  const d = domainOf(website);
  return !!d && DOMAINS.has(d);
}

module.exports = { isKnownUnicorn, domainOf, DOMAINS };
