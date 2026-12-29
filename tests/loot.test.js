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
// forEncounter: replays, and follows the rules in the README.
const enc = { code: 'C1.test', settings: { levels: [3, 3, 4, 5] }, encounter: { groups: [
  { count: 1, monster: { name: 'Banshee', cr: '4', xp: 1100, type: 'undead' } },
  { count: 2, monster: { name: 'Specter', cr: '1', xp: 200, type: 'undead' } }] } };
const e1 = Loot.forEncounter(enc), e2 = Loot.forEncounter(enc), h = Loot.forEncounter(enc, { kind: 'hoard' });
if (JSON.stringify(e1) !== JSON.stringify(e2)) { bad++; console.log('MISMATCH forEncounter replay'); }
if (e1.seed !== 'C1.test:loot' || e1.level !== 3 || e1.parts.length !== 2 || e1.parts[1].count !== 2) { bad++; console.log('MISMATCH forEncounter individual'); }
if (h.cr !== 4 || h.theme !== 'relics' || h.parts[0].mode !== 'hoard') { bad++; console.log('MISMATCH forEncounter hoard'); }
if (Loot.forEncounter({ levels: [1], monsters: [] }) !== null) { bad++; console.log('MISMATCH forEncounter empty'); }
// Beasts, oozes and plants carry no coins, except in encounters rolled before that rule (codes that do not end in .h3).
const zoo = code => ({ code, levels: [3, 3], monsters: [{ name: 'Wolf', cr: '1/4', type: 'beast', count: 3 }, { name: 'Bandit', cr: '1/8', type: 'humanoid', count: 2 }, { name: 'Ochre Jelly', cr: '2', type: 'ooze' }] });
const was = Loot.forEncounter(zoo('C1.3-3.1100..f.1..shapes...h')), now = Loot.forEncounter(zoo('C1.3-3.1100..f.1..shapes...h3'));
const same = Loot.forEncounter(zoo('C1.3-3.1100..f.1..shapes...h3'), { seed: was.seed });
if (was.parts.length !== 3 || was.without.length) { bad++; console.log('MISMATCH older encounters keep their coins'); }
if (now.parts.map(o => o.creature).join() !== 'Bandit' || now.without.map(o => o.creature + o.count).join() !== 'Wolf3,Ochre Jelly1') { bad++; console.log('MISMATCH who carries coins'); }
if (JSON.stringify(same.parts[0]) !== JSON.stringify(was.parts[1])) { bad++; console.log('MISMATCH the coins of the others moved'); }
if (Loot.encounterMarkdown(now).length !== 3 || !/Wolf \(3\): no coins/.test(Loot.encounterMarkdown(now).join('|'))) { bad++; console.log('MISMATCH no coins in Markdown'); }
const wolves = Loot.forEncounter({ levels: [1], monsters: [{ name: 'Wolf', cr: '1/4', type: 'beast' }] });
if (!wolves || wolves.parts.length || wolves.total !== 0 || !/no coins/.test(wolves.summary)) { bad++; console.log('MISMATCH only creatures without coins'); }
if (!(Loot.forEncounter(zoo('x.h3'), { kind: 'hoard' }).total > 0)) { bad++; console.log('MISMATCH a hoard is still a hoard'); }
const half = Loot.roll({ mode: 'hoard', cr: 3, level: 3, seed: 'm', multiplier: 0.5 }), full = Loot.roll({ mode: 'hoard', cr: 3, level: 3, seed: 'm' });
if (half.budget !== Math.round(full.budget * 0.5) || !/x=0.5/.test(half.link) || /x=/.test(full.link)) { bad++; console.log('MISMATCH multiplier'); }
console.log(bad ? `${bad} failures` : `ok: ${pins.length} pinned rolls replay`);
process.exit(bad ? 1 : 0);
