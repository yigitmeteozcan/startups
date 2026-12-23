#!/usr/bin/env node
// Reads every round before data/funding.json begins, and every exit, from the
// Tech.eu Funding Explorer (CC BY 4.0) -> data/rounds-past.json and
// data/europe-exits.json. Needed once: about 520 requests of the 600 an hour the
// source allows. New rounds and exits come in with the normal updates.

const path = require('path');
const P = require('../src/past-rounds');
const { createClient } = require('../src/sources/techeu');
const { START, seated } = require('../src/funding');
const { named } = require('../src/funds');

(async () => {
  const root = path.join(__dirname, '..'), client = createClient({ maxRequests: 590 });
  const rounds = new Map(), exits = new Map();
  for await (const page of client.roundsBefore('1990-01-01', START)) for (const x of page.data) { const r = named(seated(P.toRound(x))); if (r.id && r.company) rounds.set(r.id, r); }
  for await (const page of client.exits()) for (const x of page.data.map(P.toExit)) if (x) exits.set(x.id, x);
  console.log(`${P.writePast(root, rounds.values())} rounds, ${P.writeExits(root, exits.values())} exits`);
})().catch((err) => { console.error(err.message); process.exitCode = 1; });
