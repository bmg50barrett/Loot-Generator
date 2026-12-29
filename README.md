# Loot Generator

A one-page random treasure roller for D&D 5.5e, using the 2024 Dungeon Master's Guide tables. Open `index.html` in a browser. The tables and roll rules are in `loot.js`, which the page loads; keep the two files side by side.

The page is in the house style of Duckweed's D&D Tools, shared with [Dungeon Drafter](https://github.com/bmg50barrett/Dungeon-Maker) and the [Encounter Roller](https://github.com/bmg50barrett/duckweeds-encounter-roller): settings on the left, the treasure on the right in a double gold frame, a top bar that links the three tools, and two themes, Parchment and Lamplight (remembered across the three tools). `aeldara.css`, `aeldara.js` and `fonts/` are copies of Dungeon-Maker's originals; change them there and copy them here.

## Modes

- **Treasure Hoard:** coins and magic item count by monster CR, item rarity by party level, optional treasure theme (Arcana, Armaments, Implements, Relics). Hoard value is broken into coins, gemstones, art objects, trade bars and trade goods. Options for average coins, a hoarder (roll twice), coins only and a treasure multiplier.
- **Individual Treasure:** pocket coins by CR, multiplied by the number of creatures (and the treasure multiplier, if set).
- **Magic Items Only:** a set number of items by theme, with rolled or chosen rarity.

## How hoard valuables are split (house rule)

The DMG gives only a hoard's total value. The app spends it on the kinds of valuables the treasure theme allows:

- **Arcana:** gemstones. **Relics:** art objects. **Armaments:** coins and trade bars. **Implements:** coins, trade bars and trade goods.
- **Any:** coins plus one or two other kinds, chosen at random.
- Gems and art are rolled piece by piece from the DMG tables and grouped by value tier. Livestock trade goods are capped at 20 head.
- Value that can't buy a whole piece is left as coins, so the itemized total always equals the rolled hoard value.
- A "Coins only" option skips valuables entirely.

## Roll links

Every roll gets a short Roll ID, and the page address holds that ID plus your settings. Opening the link replays the exact roll, including any item rerolls. Use "Copy roll link" to grab it. Links include a version number; if the tables or roll rules change, an old link shows a warning that it may not match the original. A link copied from a local file only works on that computer; roll from the GitHub Pages copy to share one.

## Headless use

`loot.js` works without the page, for other tools such as the encounter roller and Dungeon-Maker. In a browser,
`<script src="loot.js"></script>` gives `window.Loot`; in Node, `const Loot = require("./loot.js")`.

```js
const o = Loot.roll({ mode: "hoard", cr: 5, levels: [3, 3, 4, 5], theme: "arcana", seed: "482910337:loot" });
o.total; o.items; o.valuables; o.money; o.title; o.link;   // o.link is the page's #... that replays this roll
Loot.rerollItem(o, 0);                                      // reroll one item, nothing else changes
```

Options (all optional): `mode` (hoard, individual, items), `cr` (number or text like "1/2"), `level`, or `levels` (a
list of PC levels, as the encounter roller takes them; the party level is their average, rounded down), `theme` (any,
arcana, armaments, implements, relics), `count` (creatures, individual), `items` and `rarity` (items mode), `average`,
`hoarder`, `coinsOnly`, `multiplier` (scales coins and hoard value, not item count), `seed` (any text) and `rerolls`.
The same seed and options give the same roll as the page.

### Loot for an encounter

`Loot.forEncounter` takes what Duckweed's Encounter Roller returns, so the same party facts go straight across:

```js
const enc = Encounters.roll({ levels: [3, 3, 4, 5], area: "certain" });
const loot = Loot.forEncounter(enc);                    // individual treasure for each creature group
const hoard = Loot.forEncounter(enc, { kind: "hoard" }); // one hoard by the encounter's highest CR
loot.summary; loot.total; loot.parts;                   // parts are ordinary Loot.roll results
Loot.encounterMarkdown(loot);                           // "- ..." lines for Obsidian
```

It also takes a plain `{ levels, monsters: [{ name, cr, count, type }] }`. The rules:

- **Party level** is the average of `levels`, rounded down. **CR** for a hoard is the highest CR in the encounter.
- **Individual** (the default) rolls pocket coins for each creature group, by its CR and multiplied by its count. Beasts,
  oozes and plants carry none: they are in `without`, not in `parts` (which can be empty). Encounter Roller seed codes from
  before this rule (any that does not end in `.h3`) keep the coins they gave. **Hoard**
  rolls one hoard; `hoarder` and `coinsOnly` work as on the page.
- **Theme** is picked from the creatures, weighted by XP: fiends, undead and celestials give Relics; aberrations,
  elementals and constructs give Arcana; humanoids and giants give Armaments (Arcana for casters, Relics for priests and
  cultists); anything else gives Any. Pass `theme` to choose.
- **Seed** defaults to the encounter's seed code plus `:loot`, so the same encounter always gives the same loot, and
  rolling loot never changes the encounter. Pass `seed` for a fresh roll.
- `multiplier` scales the treasure (for lower or higher magic games). Returns `null` when there are no creatures.

Tests: `node tests/links.test.js` opens crafted and broken roll links in the page's own script and checks that nothing from a link reaches the page as HTML. `node tests/style.test.js` checks the house-style copies match Dungeon-Maker's (with a Dungeon-Maker folder beside this one) and the page uses them. `node tests/loot.test.js` replays 1,320 rolls the page made before `loot.js` existed, so old roll links keep
matching. If a change to the tables or roll rules is meant to change rolls, bump `LINK_VERSION` in `loot.js` and
regenerate `tests/pinned-rolls.json`.

## Notes

- Every magic item name links to its D&D Beyond page (2024 versions; all 393 table entries matched, none needed a 2014 fallback). Variants share their base item's page, e.g. "Ioun Stone (agility)" opens Ioun Stone.

- One source typo corrected: D&D Beyond lists "Potion of Storm Giant Strength (storm)"; it appears here as "Potion of Giant Strength (storm)" to match the other strength potions.
