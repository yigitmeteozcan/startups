// Draws docs/finch-1.5-benchmark.pdf from src/finch-report.js. Needs Playwright; CHROMIUM names another browser file.
const fs = require('fs');
const path = require('path');
const { html, numbers } = require('../src/finch-report');

const docs = path.join(__dirname, '..', 'docs');
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join(docs, 'vendor', 'fonts', f)).toString('base64')}`;

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await browser.newPage({ viewport: { width: 890, height: 1258 } });
  await page.setContent(html({ sans: font('Geist-latin.woff2'), mono: font('GeistMono-latin.woff2') }));
  await page.evaluate(() => document.fonts.ready);
  // Nothing may run into the footer or out of its box.
  const over = await page.evaluate(() => [...document.querySelectorAll('section')].map((s, i) => Math.round(s.querySelector('footer').getBoundingClientRect().top - s.querySelector('main').getBoundingClientRect().bottom)));
  console.log('Room above each footer, px:', over.join(' '));
  if (over.some((n) => n < 8)) { await browser.close(); throw new Error('A page is too full.'); }
  await page.pdf({ path: process.argv[2] || path.join(docs, 'finch-1.5-benchmark.pdf'), preferCSSPageSize: true, printBackground: true });
  await browser.close();
  const n = numbers();
  console.log(`Finch costs less in ${n.wins} of ${n.rows.length}, ${n.low.times.toFixed(1)}× to ${n.top.times.toFixed(1)}×.`);
})();
