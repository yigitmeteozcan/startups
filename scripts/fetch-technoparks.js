#!/usr/bin/env node
// `npm run fetch:technoparks` — reads the company lists of Turkey's technoparks
// (see src/technoparks.js) and writes data/technoparks.json. Skips itself when the
// file is less than six days old; FORCE=1 reads them anyway.

const fs = require('fs');
const path = require('path');
const { updateTechnoparks } = require('../src/technoparks');

const rootDir = path.resolve(__dirname, '..');
const companies = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'all.json'), 'utf8'));
updateTechnoparks({ rootDir, companies, force: process.env.FORCE === '1' })
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Technoparks failed:', err.message);
    process.exit(1);
  });
