// Every pinned roll (made by the page before loot.js existed) must come out the same, so old roll links keep working.
// Run: node tests/loot.test.js
const crypto = require('crypto');
const Loot = require('../loot.js');
const pins = require('./pinned-rolls.json');
let bad = 0;
for (const { p, s, r, sha } of pins) {
  const got = crypto.createHash('sha1').update(JSON.stringify(Loot.generate(p, s, r.slice()))).digest('hex').slice(0, 16);
  if (got !== sha) { if (bad++ < 5) console.log('MISMATCH', s, JSON.stringify(p)); }
}
// The friendly API gives the same roll as the page's link keys.
const a = Loot.roll({ mode: 'hoard', cr: 5, level: 7, theme: 'relics', seed: 'abc', hoarder: true });
const b = Loot.generate({ m: 'hoard', cr: 5, lv: 7, th: 'relics', ct: 1, n: 1, rar: 'roll', avg: 0, hd: 1, co: 0 }, 'abc', []);
if (JSON.stringify(a.items) !== JSON.stringify(b.items) || a.total !== Loot.totalGp(b)) { bad++; console.log('MISMATCH roll() vs generate()'); }
if (Loot.partyLevel([3, 3, 4, 5]) !== 3 || Loot.crNum('1/2') !== 0.5) { bad++; console.log('MISMATCH helpers'); }
console.log(bad ? `${bad} failures` : `ok: ${pins.length} pinned rolls replay`);
process.exit(bad ? 1 : 0);
