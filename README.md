# Loot Generator

A one-page random treasure roller for D&D 5.5e, using the 2024 Dungeon Master's Guide tables. Open `index.html` in a browser; everything, including the data, is in that one file.

## Modes

- **Treasure Hoard:** coins and magic item count by monster CR, item rarity by party level, optional treasure theme (Arcana, Armaments, Implements, Relics). Hoard value is broken into coins, gemstones, art objects, trade bars and trade goods. Options for average coins, a hoarder (roll twice) and coins only.
- **Individual Treasure:** pocket coins by CR, multiplied by the number of creatures.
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

## Notes

- Every magic item name links to its D&D Beyond page (2024 versions; all 393 table entries matched, none needed a 2014 fallback). Variants share their base item's page, e.g. "Ioun Stone (agility)" opens Ioun Stone.

- One source typo corrected: D&D Beyond lists "Potion of Storm Giant Strength (storm)"; it appears here as "Potion of Giant Strength (storm)" to match the other strength potions.
- Contains DMG content. Private use only.
