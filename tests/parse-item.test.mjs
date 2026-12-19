import test from 'node:test';
import assert from 'node:assert/strict';
import { parseClipboardItem } from '../scripts/lib/item-parser.mjs';

test('parseClipboardItem parses Rare PoE 2 Two-Hand Mace with DPS, runes, implicit, desecrated, corrupted', () => {
  const raw = `Item Class: Two Hand Maces
Rarity: Rare
Doom Crusher
Cultist Greathammer
--------
Quality: +20% (augmented)
Physical Damage: 200-400 (augmented)
Elemental Damage: 50-100 (augmented)
Critical Hit Chance: 6.50%
Attacks per Second: 1.50 (augmented)
--------
Requirements:
Level: 65
Str: 150
--------
Sockets: S S
--------
Item Level: 79
--------
+20% to Physical Damage (rune)
--------
25% increased Stun Buildup (implicit)
--------
140% increased Physical Damage
Adds 25 to 50 Fire Damage
+22% to Fire Resistance (desecrated)
--------
Corrupted`;

  const item = parseClipboardItem(raw);
  assert.equal(item.itemClass, 'Two Hand Maces');
  assert.equal(item.rarity, 'Rare');
  assert.equal(item.name, 'Doom Crusher');
  assert.equal(item.baseType, 'Cultist Greathammer');
  assert.equal(item.quality, 20);
  assert.equal(item.itemLevel, 79);
  assert.deepEqual(item.requirements, { level: 65, str: 150, dex: null, int: null });
  assert.equal(item.sockets, 'S S');
  assert.deepEqual(item.dps, { physical: 450, elemental: 112.5, chaos: 0, total: 562.5 });
  assert.deepEqual(item.runeMods, ['+20% to Physical Damage']);
  assert.deepEqual(item.implicits, ['25% increased Stun Buildup']);
  assert.deepEqual(item.explicits, [
    '140% increased Physical Damage',
    'Adds 25 to 50 Fire Damage',
    '+22% to Fire Resistance',
  ]);
  assert.equal(item.flags.corrupted, true);
  assert.equal(item.flags.desecrated, true);
});

test('parseClipboardItem handles Magic 1-line header without separate baseType', () => {
  const raw = `Item Class: Rings
Rarity: Magic
Ruby Ring of the Tempest
--------
Requirements:
Level: 24
--------
Item Level: 32
--------
+25% to Fire Resistance (implicit)
--------
+18% to Lightning Resistance`;

  const item = parseClipboardItem(raw);
  assert.equal(item.rarity, 'Magic');
  assert.equal(item.name, 'Ruby Ring of the Tempest');
  assert.equal(item.baseType, 'Ruby Ring of the Tempest');
  assert.equal(item.dps, null);
  assert.deepEqual(item.implicits, ['+25% to Fire Resistance']);
  assert.deepEqual(item.explicits, ['+18% to Lightning Resistance']);
});

test('parseClipboardItem parses Rare Body Armour with inline Requirements and defences', () => {
  const raw = `Item Class: Body Armours
Rarity: Rare
Viper Shell
Expert Altar Robe
--------
Armour: 420 (augmented)
Energy Shield: 260 (augmented)
--------
Requires: Level 65, 110 Str, 80 Int
--------
Item Level: 80
--------
+112 to maximum Life
+38% to Cold Resistance
+34% to Lightning Resistance`;

  const item = parseClipboardItem(raw);
  assert.equal(item.itemClass, 'Body Armours');
  assert.equal(item.properties.armour, 420);
  assert.equal(item.properties.energyShield, 260);
  assert.deepEqual(item.requirements, { level: 65, str: 110, dex: null, int: 80 });
  assert.equal(item.itemLevel, 80);
  assert.equal(item.explicits.length, 3);
});

test('parseClipboardItem handles separate Fire/Cold/Lightning weapon damage, colon-less flask lines, standalone Desecrated, and PoB2 BasePercentile headers', () => {
  const eleWeapon = `Item Class: Bows
Rarity: Rare
Storm Song
Expert Dualstring Bow
--------
Quality: +20% (augmented)
Physical Damage: 100-200 (augmented)
Fire Damage: 20-40 (augmented)
Cold Damage: 30-50 (augmented)
Lightning Damage: 10-90 (augmented)
Attacks per Second: 1.50 (augmented)
--------
Requires: Level 70, 140 Dex
--------
Item Level: 81
--------
Desecrated
--------
+2 to Level of all Projectile Skills`;

  const w = parseClipboardItem(eleWeapon);
  assert.equal(w.quality, 20);
  assert.deepEqual(w.requirements, { level: 70, str: null, dex: 140, int: null });
  assert.deepEqual(w.dps, { physical: 225, elemental: 180, chaos: 0, total: 405 });
  assert.equal(w.flags.desecrated, true);
  assert.deepEqual(w.explicits, ['+2 to Level of all Projectile Skills']);

  const pobXmlItem = `Rarity: RARE
Iron Fortress
Expert Plate
Armour: 850
ArmourBasePercentile: 0.85
League: Conquerors of Wraeclast
Item Level: 82
LevelReq: 72
Quality: 20
Sockets: S S
Implicits: 1
+20 to maximum Life
+110 to maximum Life
Desecrated`;

  const p = parseClipboardItem(pobXmlItem);
  assert.equal(p.itemLevel, 82);
  assert.equal(p.requirements.level, 72);
  assert.equal(p.properties.armour, 850);
  assert.deepEqual(p.implicits, ['+20 to maximum Life']);
  assert.deepEqual(p.explicits, ['+110 to maximum Life']);
  assert.equal(p.flags.desecrated, true);
});
