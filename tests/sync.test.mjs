import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runSync } from '../scripts/sync.mjs';

function makeMockFetch({ failMeta = false } = {}) {
  const treeJson = JSON.stringify({
    classes: [
      {
        name: 'Warrior',
        base_str: 15,
        base_dex: 7,
        base_int: 7,
        ascendancies: [
          { id: 'Titan', name: 'Titan' },
          { id: 'Warbringer', name: 'Warbringer' },
        ],
      },
    ],
    nodes: {
      '10': { ascendancyName: 'Titan', isNotable: true, name: 'Hulking Form', stats: ['50% increased effect of Small Passive Skills'] },
    },
  });

  const gemsLua = `return {
    ["Metadata/Items/Gems/SkillGemLeapSlam"] = {
      name = "Leap Slam",
      baseTypeName = "Leap Slam",
      grantedEffectId = "LeapSlamPlayer",
      tags = { strength = true, attack = true, slam = true },
      gemType = "Attack",
      tagString = "Attack, Slam",
      weaponRequirements = "One Hand Mace, Two Hand Mace",
      reqStr = 100, reqDex = 0, reqInt = 0, Tier = 7, naturalMaxLevel = 20,
    },
  }`;

  const skillLua = `return function(skills)
    skills["LeapSlamPlayer"] = {
      name = "Leap Slam",
      description = "Jump and slam.",
      skillTypes = { [SkillType.Attack] = true, [SkillType.Slam] = true },
      levels = { [1] = { levelRequirement = 22 } },
    }
  end`;

  const tradeStatsLua = `return {
    { ["entries"] = { { ["id"] = "pseudo.pseudo_total_life", ["text"] = "+# total maximum Life", ["type"] = "pseudo" } } }
  }`;

  const uniqueAmuletLua = `return {
[[
Astramentis
Stellar Amulet
Implicits: 1
+(5-7) to all Attributes
]]
  }`;

  const maxrollHtml = `
<div role="rowgroup" class="_BuildTable__rows_1">
  <div role="row" class="_BuildTableRow_1">
    <a href="/poe2/build-guides/earthshatter-titan-build-guide"></a>
    <img src="https://assets-ng.maxroll.gg/images/poe2/ascendancy/titan.webp" />
    <span class="_BuildTableRow__title_1">Earthshatter Titan Build Guide</span>
    <span class="_BuildTableRow__subtitle_1"><a>Palsteron</a></span>
    <span class="_BuildTableTag_1">Conquerors of Wraeclast 1.0</span>
    <span class="_BuildTableTag_1">Endgame</span>
    <div class="_BuildTableRow__date_1"><span>Updated </span>Dec 18, 2026</div>
  </div>
</div>`;

  const ninjaIndex = JSON.stringify({
    buildLeagues: [{ name: 'Conquerors of Wraeclast', url: 'conquerorsofwraeclast', indexed: true }],
  });
  const ninjaBuilds = JSON.stringify({
    leagueBuilds: [
      {
        leagueName: 'Conquerors of Wraeclast',
        leagueUrl: 'conquerorsofwraeclast',
        total: 120000,
        statistics: [{ class: 'Titan', percentage: 4.5, trend: 1 }],
      },
    ],
  });

  return async (url) => {
    const ok = (body) => ({ ok: true, status: 200, text: async () => body, json: async () => JSON.parse(body) });
    const err = (status) => ({ ok: false, status, text: async () => 'error', json: async () => ({}) });

    if (url.includes('TreeData/1_0/tree.json')) return ok(treeJson);
    if (url.includes('src/Data/Gems.lua')) return ok(gemsLua);
    if (url.includes('src/Data/Skills/')) return ok(url.includes('act_str.lua') ? skillLua : 'return function() end');
    if (url.includes('TradeSiteStats.lua')) return ok(tradeStatsLua);
    if (url.includes('contents/src/Data/Uniques')) return ok(JSON.stringify([{ name: 'amulet.lua', type: 'file' }]));
    if (url.includes('src/Data/Uniques/')) return ok(uniqueAmuletLua);
    if (url.includes('releases/latest')) return ok(JSON.stringify({ tag_name: 'v0.26.0' }));
    if (url.includes('maxroll.gg')) return failMeta ? err(503) : ok(maxrollHtml);
    if (url.includes('poe.ninja') && url.includes('build-index-state')) return failMeta ? err(503) : ok(ninjaBuilds);
    if (url.includes('poe.ninja') && url.includes('index-state')) return failMeta ? err(503) : ok(ninjaIndex);
    return err(404);
  };
}

test('runSync populates data/generated, manifest, and references while preserving manual files', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-sync-'));
  try {
    const skillDir = path.join(tmp, '.opencode', 'skills', 'poe2-warrior');
    fs.mkdirSync(path.join(skillDir, 'references'), { recursive: true });
    const customSkill = 'CUSTOM SKILL CONTENT DO NOT TOUCH\n';
    const customArchetypes = 'CUSTOM ARCHETYPES CONTENT DO NOT TOUCH\n';
    fs.writeFileSync(path.join(skillDir, 'SKILL.md'), customSkill);
    fs.writeFileSync(path.join(skillDir, 'references', 'archetypes.md'), customArchetypes);

    const report1 = await runSync({ rootDir: tmp, fetchFn: makeMockFetch(), logger: () => {} });
    assert.equal(report1.counts.classes, 1);
    assert.equal(report1.counts.gems, 1);
    assert.equal(report1.counts.metaGuides, 1);

    for (const f of [
      'classes.json',
      'tree-nodes.json',
      'gems.json',
      'uniques.json',
      'trade-stats.json',
      'meta-guides.json',
      'ninja-stats.json',
    ]) {
      assert.ok(fs.existsSync(path.join(tmp, 'data', 'generated', f)), `missing ${f}`);
    }
    assert.ok(fs.existsSync(path.join(tmp, 'data', 'manifest.json')));
    assert.ok(fs.existsSync(path.join(skillDir, 'references', 'ascendancies.md')));
    assert.ok(fs.existsSync(path.join(skillDir, 'references', 'meta.md')));

    // Re-run sync to verify idempotency and preservation of manual files
    await runSync({ rootDir: tmp, fetchFn: makeMockFetch(), logger: () => {} });
    assert.equal(fs.readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8'), customSkill);
    assert.equal(fs.readFileSync(path.join(skillDir, 'references', 'archetypes.md'), 'utf8'), customArchetypes);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runSync preserves valid cached meta files, meta.md timestamp, pobRelease, and uniques on partial network failure', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-sync-fail-'));
  try {
    await runSync({ rootDir: tmp, fetchFn: makeMockFetch({ failMeta: false }), logger: () => {} });
    const metaPath = path.join(tmp, '.opencode', 'skills', 'poe2-warrior', 'references', 'meta.md');
    fs.writeFileSync(metaPath, fs.readFileSync(metaPath, 'utf8').replace(/\d{4}-\d{2}-\d{2}/, '2026-01-01'));
    const metaBefore = fs.readFileSync(metaPath, 'utf8');
    const guidesBefore = fs.readFileSync(path.join(tmp, 'data', 'generated', 'meta-guides.json'), 'utf8');
    const uniquesBefore = fs.readFileSync(path.join(tmp, 'data', 'generated', 'uniques.json'), 'utf8');

    const baseFailFetch = makeMockFetch({ failMeta: true });
    const partialFailFetch = async (url, opts) => {
      if (url.includes('releases/latest')) return { ok: false, status: 403, text: async () => 'rate limit', json: async () => ({}) };
      if (url.includes('contents/src/Data/Uniques')) {
        return { ok: true, status: 200, text: async () => JSON.stringify([{ name: 'amulet.lua', type: 'file' }, { name: 'ring.lua', type: 'file' }]) };
      }
      if (url.includes('Uniques/ring.lua')) return { ok: false, status: 503, text: async () => 'err', json: async () => ({}) };
      return baseFailFetch(url, opts);
    };

    const report2 = await runSync({ rootDir: tmp, fetchFn: partialFailFetch, logger: () => {} });
    assert.ok(report2.warnings.some((w) => /maxroll/i.test(w)));
    assert.ok(report2.warnings.some((w) => /poe\.ninja/i.test(w)));
    assert.equal(report2.pobRelease, 'v0.26.0', 'cached pobRelease should be preserved on release lookup failure');

    const metaAfter = fs.readFileSync(metaPath, 'utf8');
    const guidesAfter = fs.readFileSync(path.join(tmp, 'data', 'generated', 'meta-guides.json'), 'utf8');
    const uniquesAfter = fs.readFileSync(path.join(tmp, 'data', 'generated', 'uniques.json'), 'utf8');
    assert.equal(guidesAfter, guidesBefore);
    assert.equal(metaAfter, metaBefore, 'stale meta.md should not have its date rewritten when both meta sources fail');
    assert.equal(uniquesAfter, uniquesBefore, 'cached uniques.json should not be truncated on partial unique file failure');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
