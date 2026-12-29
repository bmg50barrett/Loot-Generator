// Roll links are text anyone can write, so the page must show what is in them as text and cope with values it doesn't know.
// Runs the page's own script on a small stand-in for the browser. Run: node tests/links.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const html = read('index.html');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('loadFromHash'));
const optionsOf = id => [...html.match(new RegExp(`<select id="${id}">([\\s\\S]*?)</select>`))[1].matchAll(/value="([^"]*)"/g)].map(m => m[1]);

/** Open the page at this hash; gives the HTML it shows as the result ('' when the link holds no roll). */
function open(hash) {
  const els = {};
  const element = id => {
    const options = ['theme', 'rarity'].includes(id) ? optionsOf(id) : null;
    let value = options ? options[0] : '';
    return {
      innerHTML: '', textContent: '', checked: false, addEventListener() {}, closest: () => ({ classList: { toggle() {} } }),
      get value() { return value; },
      set value(v) { value = options && !options.includes(String(v)) ? '' : String(v); }, // (as a <select> does)
    };
  };
  const document = { getElementById: id => (els[id] = els[id] || element(id)), querySelectorAll: () => [] };
  const page = { document, location: { hash, href: 'https://loot.duckweed.dev/' + hash }, history: {}, navigator: {}, URLSearchParams, console, setTimeout, addEventListener() {} };
  page.window = page;
  vm.createContext(page);
  vm.runInContext(read('loot.js'), page);
  vm.runInContext(script, page);
  return els.result ? els.result.innerHTML : '';
}

let bad = 0;
const check = (name, ok) => { if (!ok) { bad++; console.log('FAILED', name); } };
const link = o => '#' + new URLSearchParams({ v: '1', s: 'abc', m: 'hoard', cr: '3', lv: '3', th: 'any', ct: '1', n: '1', rar: 'roll', avg: '0', hd: '0', co: '0', ...o });
const EVIL = `"'><img src=x onerror=alert(1)><script>alert(2)</script>`;
const isRoll = h => h.includes('class="res-title"');

for (const m of ['hoard', 'individual', 'items']) {
  const shown = open(link({ m, s: EVIL }));
  check(`${m}: the seed is shown as text`, isRoll(shown) && shown.includes('Roll &quot;&#39;&gt;&lt;img src=x') && !/<img|<script/i.test(shown));
  for (const key of ['v', 'cr', 'lv', 'th', 'ct', 'n', 'rar', 'avg', 'hd', 'co', 'x', 'r']) {
    const got = open(link({ m, [key]: EVIL }));
    check(`${m}: ${key} never reaches the page as HTML`, isRoll(got) && !/<img|<script|onerror/i.test(got));
  }
  check(`${m}: an unknown theme falls back to Any`, open(link({ m, th: 'bogus' })) === open(link({ m })));
  check(`${m}: an unknown rarity falls back to the party level`, open(link({ m, rar: 'bogus' })) === open(link({ m })));
  check(`${m}: a link with only a seed still opens`, isRoll(open(`#s=abc&m=${m}`)));
}
check('an unknown kind of treasure is not a roll', !isRoll(open(link({ m: EVIL }))));
check('an ordinary link shows its seed', open(link({ s: 'C1.3-3-3-3.1100..f.abc..shapes..forest+hill.h2:loot' })).includes('Roll C1.3-3-3-3.1100..f.abc..shapes..forest+hill.h2:loot</span>'));

console.log(bad ? `${bad} failures` : 'links: all checks passed');
process.exit(bad ? 1 : 0);
