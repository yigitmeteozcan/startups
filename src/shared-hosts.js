// Hosts that many unrelated companies use as their "website" — never treat a
// shared host as evidence that two records are the same company.
const SHARED_HOSTS = new Set([
  'linkedin.com', 'facebook.com', 'twitter.com', 'x.com', 'instagram.com', 'angel.co',
  'wellfound.com', 'crunchbase.com', 'medium.com', 'github.com', 'google.com', 'sites.google.com',
  'docs.google.com', 'play.google.com', 'apps.apple.com', 'youtube.com', 'linktr.ee', 'notion.so',
  'notion.site', 'bit.ly', 'ycombinator.com', 'techstars.com', 'antler.co', '500.co', 'joinef.com',
  'techcrunch.com', 'googleblog.blogspot.com', 'substack.com', 'webflow.io', 'wixsite.com', 'carrd.co', 'producthunt.com',
]);

module.exports = { SHARED_HOSTS };
