import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toSlug,
  parseTreeJson,
  parseGemsLua,
  parseSkillsLua,
  mergeGemsAndSkills,
  parseTradeStatsLua,
  parseUniqueFileLua,
} from '../scripts/lib/pob-parsers.mjs';

test('toSlug normalizes class and ascendancy names', () => {
  assert.equal(toSlug('Smith of Kitava'), 'smith-of-kitava');
  assert.equal(toSlug('Acolyte of Chayula'), 'acolyte-of-chayula');
  assert.equal(toSlug('Warrior'), 'warrior');
});

test('parseTreeJson extracts classes, Lich/Abyssal Lich replacement, and node kinds', () => {
  const sampleTree = {
    classes: [
      {
        name: 'Witch',
        base_str: 7,
        base_dex: 7,
        base_int: 15,
        ascendancies: [
          { id: 'Infernalist', name: 'Infernalist' },
          { id: 'Lich', name: 'Lich', replaceBy: 'Abyssal Lich' },
          { id: 'Abyssal Lich', name: 'Abyssal Lich', replace: 'Lich' },
        ],
      },
    ],
    nodes: {
      '52': { isKeystone: true, name: "Zealot's Oath", stats: ['Excess Life Recovery is applied to ES'] },
      '55': { isNotable: true, name: 'Fast Acting Toxins', stats: ['Damaging Ailments deal damage 12% faster'] },
      '30': { ascendancyName: 'Lich', isNotable: true, name: 'Rupture the Soul', stats: ['Cursed Enemies explode'] },
      '74': { ascendancyName: 'Lich', isAscendancyStart: true, name: 'Lich', stats: [] },
      '344': { isJewelSocket: true, name: 'Jewel Socket', stats: [] },
      '900': { name: 'Spell Damage', stats: ['10% increased Spell Damage'] },
      root: { name: 'root', stats: [] },
    },
  };

  const { classes, treeNodes } = parseTreeJson(sampleTree);
  assert.equal(classes.length, 1);
  assert.equal(classes[0].slug, 'witch');
  assert.equal(classes[0].baseInt, 15);
  assert.equal(classes[0].ascendancies.length, 3);
  assert.equal(classes[0].ascendancies[1].replacedBy, 'Abyssal Lich');
  assert.equal(classes[0].ascendancies[2].replaces, 'Lich');

  assert.equal(treeNodes['52'].kind, 'keystone');
  assert.equal(treeNodes['55'].kind, 'notable');
  assert.equal(treeNodes['30'].kind, 'ascendancy');
  assert.equal(treeNodes['30'].ascendancy, 'Lich');
  assert.equal(treeNodes['30'].isNotable, true);
  assert.equal(treeNodes['74'].kind, 'ascendancyStart');
  assert.equal(treeNodes['74'].isNotable, false);
  assert.equal(treeNodes['344'].kind, 'jewel');
  assert.equal(treeNodes['900'].kind, 'small');
  assert.equal(treeNodes.root, undefined);
});

test('parseGemsLua + parseSkillsLua + mergeGemsAndSkills handle active, spirit, and RPN supports', () => {
  const gemsLua = `return {
\t["Metadata/Items/Gems/SkillGemLeapSlam"] = {
\t\tname = "Leap Slam",
\t\tbaseTypeName = "Leap Slam",
\t\tgameId = "Metadata/Items/Gems/SkillGemLeapSlam",
\t\tvariantId = "LeapSlam",
\t\tgrantedEffectId = "LeapSlamPlayer",
\t\ttags = { strength = true, attack = true, melee = true, slam = true, },
\t\tgemType = "Attack",
\t\ttagString = "Melee, Slam, AoE",
\t\tweaponRequirements = "One Hand Mace, Two Hand Mace",
\t\treqStr = 100,
\t\treqDex = 0,
\t\treqInt = 0,
\t\tTier = 7,
\t\tnaturalMaxLevel = 20,
\t},
\t["Metadata/Items/Gems/SkillGemHeraldOfAsh"] = {
\t\tname = "Herald of Ash",
\t\tbaseTypeName = "Herald of Ash",
\t\tgameId = "Metadata/Items/Gems/SkillGemHeraldOfAsh",
\t\tvariantId = "HeraldOfAsh",
\t\tgrantedEffectId = "HeraldOfAshPlayer",
\t\ttags = { strength = true, buff = true, persistent = true, },
\t\tgemType = "Buff",
\t\ttagString = "Buff, Persistent, Fire",
\t\treqStr = 100,
\t\treqDex = 0,
\t\treqInt = 0,
\t\tTier = 4,
\t\tnaturalMaxLevel = 20,
\t},
\t["Metadata/Items/Gems/SupportGemAftershock"] = {
\t\tname = "Aftershock I",
\t\tbaseTypeName = "Aftershock I",
\t\tgameId = "Metadata/Items/Gems/SupportGemAftershock",
\t\tvariantId = "SupportAftershock",
\t\tgrantedEffectId = "SupportAftershockChancePlayer",
\t\ttags = { strength = true, support = true, },
\t\tgemType = "Support",
\t\ttagString = "Support, Slam",
\t\treqStr = 100,
\t\treqDex = 0,
\t\treqInt = 0,
\t\tTier = 1,
\t\tnaturalMaxLevel = 1,
\t},
}`;

  const skillsLua = `return function(skills, mod, flag, skill)
skills["LeapSlamPlayer"] = {
\tname = "Leap Slam",
\tdescription = "Jump into the air, slamming enemies.",
\tskillTypes = { [SkillType.Attack] = true, [SkillType.Melee] = true, [SkillType.Slam] = true, [SkillType.Hit] = true, },
\tweaponTypes = { ["One Hand Mace"] = true, ["Two Hand Mace"] = true, },
\tlevels = {
\t\t[1] = { levelRequirement = 22, cost = { Mana = 14, }, },
\t},
}
skills["HeraldOfAshPlayer"] = {
\tname = "Herald of Ash",
\tdescription = "Overkill ignites nearby enemies.",
\tskillTypes = { [SkillType.Buff] = true, [SkillType.HasReservation] = true, [SkillType.Persistent] = true, },
\tlevels = {
\t\t[1] = { levelRequirement = 0, spiritReservationFlat = 30, },
\t},
}
skills["SupportAftershockChancePlayer"] = {
\tname = "Aftershock I",
\tdescription = "Supports Slams you use yourself.",
\tsupport = true,
\trequireSkillTypes = { SkillType.Attack, SkillType.Warcry, SkillType.OR, SkillType.Hit, SkillType.AND, },
\taddSkillTypes = { },
\texcludeSkillTypes = { SkillType.Triggered, SkillType.Persistent, },
\tgemFamily = { "Aftershock",},
\tlevels = {
\t\t[1] = { levelRequirement = 0, },
\t},
}
end`;

  const gemsMap = parseGemsLua(gemsLua);
  const skillsMap = parseSkillsLua(skillsLua);
  const merged = mergeGemsAndSkills(gemsMap, skillsMap);

  assert.equal(merged.length, 3);
  const ash = merged.find((g) => g.name === 'Herald of Ash');
  assert.equal(ash.kind, 'spirit');
  assert.equal(ash.spiritReservationFlat, 30);
  assert.equal(ash.description, 'Overkill ignites nearby enemies.');

  const leap = merged.find((g) => g.name === 'Leap Slam');
  assert.equal(leap.kind, 'active');
  assert.equal(leap.weaponRequirements, 'One Hand Mace, Two Hand Mace');
  assert.deepEqual(leap.weaponTypes, ['One Hand Mace', 'Two Hand Mace']);
  assert.ok(leap.skillTypes.includes('Slam'));

  const sup = merged.find((g) => g.name === 'Aftershock I');
  assert.equal(sup.kind, 'support');
  assert.deepEqual(sup.requireSkillTypes, ['Attack', 'Warcry', 'OR', 'Hit', 'AND']);
  assert.deepEqual(sup.excludeSkillTypes, ['Triggered', 'Persistent']);
  assert.deepEqual(sup.gemFamily, ['Aftershock']);
});

test('parseTradeStatsLua extracts id, text, and type', () => {
  const lua = `return {
\t{
\t\t["entries"] = {
\t\t\t{
\t\t\t\t["id"] = "pseudo.pseudo_total_life",
\t\t\t\t["text"] = "+# total maximum Life",
\t\t\t\t["type"] = "pseudo",
\t\t\t},
\t\t\t{
\t\t\t\t["id"] = "explicit.stat_3299347043",
\t\t\t\t["text"] = "+# to maximum Life",
\t\t\t\t["type"] = "explicit",
\t\t\t},
\t\t},
\t},
}`;
  const stats = parseTradeStatsLua(lua);
  assert.equal(stats.length, 2);
  assert.deepEqual(stats[0], {
    id: 'pseudo.pseudo_total_life',
    text: '+# total maximum Life',
    type: 'pseudo',
  });
});

test('parseUniqueFileLua keeps only Current variant mods and strips tags', () => {
  const lua = `return {
[[
Astramentis
Stellar Amulet
Variant: Pre 0.2.0
Variant: Current
Implicits: 1
{tags:attribute}+(5-7) to all Attributes
{variant:1}{tags:attribute}+(80-100) to all Attributes
{variant:2}{tags:attribute}+(50-100) to all Attributes
{tags:physical,attack}-4 Physical Damage taken from Attack Hits
]],[[
Beacon of Azis
Solar Amulet
Implicits: 1
+(10-15) to Spirit
{tags:mana}+(60-100) to maximum Mana
]]
}`;
  const uniques = parseUniqueFileLua(lua, 'amulet');
  assert.equal(uniques.length, 2);
  assert.equal(uniques[0].name, 'Astramentis');
  assert.equal(uniques[0].baseType, 'Stellar Amulet');
  assert.equal(uniques[0].slot, 'amulet');
  assert.deepEqual(uniques[0].mods, [
    '+(5-7) to all Attributes',
    '+(50-100) to all Attributes',
    '-4 Physical Damage taken from Attack Hits',
  ]);
  assert.equal(uniques[1].name, 'Beacon of Azis');
  assert.deepEqual(uniques[1].mods, ['+(10-15) to Spirit', '+(60-100) to maximum Mana']);
});
