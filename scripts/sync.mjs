import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  parseTreeJson,
  parseGemsLua,
  parseSkillsLua,
  mergeGemsAndSkills,
  parseTradeStatsLua,
  parseUniqueFileLua,
} from './lib/pob-parsers.mjs';
import { parseMaxrollHtml, parseNinjaState } from './lib/meta-parsers.mjs';
import { renderAscendanciesMd, renderMetaMd } from './lib/render-references.mjs';

const POB_REPO = 'PathOfBuildingCommunity/PathOfBuilding-PoE2';
const SKILL_LUA_FILES = [
  'act_str.lua',
  'act_dex.lua',
  'act_int.lua',
  'sup_str.lua',
  'sup_dex.lua',
  'sup_int.lua',
  'other.lua',
  'minion.lua',
];

const FALLBACK_UNIQUE_FILES = [
  'amulet.lua',
  'axe.lua',
  'belt.lua',
  'body.lua',
  'boots.lua',
  'bow.lua',
  'claw.lua',
  'coin.lua',
  'crossbow.lua',
  'dagger.lua',
  'flail.lua',
  'flask.lua',
  'focus.lua',
  'gloves.lua',
  'helmet.lua',
  'jewel.lua',
  'mace.lua',
  'quiver.lua',
  'ring.lua',
  'sceptre.lua',
  'shield.lua',
  'spear.lua',
  'staff.lua',
  'sword.lua',
  'talisman.lua',
  'traptool.lua',
  'wand.lua',
];

function readJsonIfExists(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function writeTextAtomic(filePath, text) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, text, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

async function fetchText(fetchFn, url) {
  const res = await fetchFn(url, {
    headers: { 'User-Agent': 'Poe2BuildnMarket-Sync/0.1' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.text();
}

async function fetchJson(fetchFn, url) {
  const text = await fetchText(fetchFn, url);
  return JSON.parse(text);
}

export async function runSync({
  rootDir = path.resolve(import.meta.dirname, '..'),
  fetchFn = globalThis.fetch,
  logger = console.log,
  pobRef = 'dev',
  leagueUrl = 'conquerorsofwraeclast',
} = {}) {
  const rawBase = `https://raw.githubusercontent.com/${POB_REPO}/${pobRef}`;
  const dataDir = path.join(rootDir, 'data');
  const genDir = path.join(dataDir, 'generated');
  fs.mkdirSync(genDir, { recursive: true });

  const warnings = [];
  const prevManifest = readJsonIfExists(path.join(dataDir, 'manifest.json'), null);
  let pobRelease = prevManifest?.pobRelease ?? pobRef;

  try {
    const rel = await fetchJson(fetchFn, `https://api.github.com/repos/${POB_REPO}/releases/latest`);
    if (rel?.tag_name) pobRelease = rel.tag_name;
  } catch (err) {
    warnings.push(`GitHub release lookup skipped: ${err.message}`);
  }

  // 1. Passive tree & classes (critical)
  logger('[sync] Fetching PoB2 1.0 tree.json...');
  let classes = readJsonIfExists(path.join(genDir, 'classes.json'));
  let treeNodes = readJsonIfExists(path.join(genDir, 'tree-nodes.json'));
  try {
    const treeObj = await fetchJson(fetchFn, `${rawBase}/src/TreeData/1_0/tree.json`);
    const parsed = parseTreeJson(treeObj);
    if (!parsed.classes.length) throw new Error('tree.json returned 0 classes');
    classes = parsed.classes;
    treeNodes = parsed.treeNodes;
    writeJsonAtomic(path.join(genDir, 'classes.json'), classes);
    writeJsonAtomic(path.join(genDir, 'tree-nodes.json'), treeNodes);
  } catch (err) {
    if (!classes || !treeNodes) throw new Error(`Failed to fetch critical tree.json: ${err.message}`);
    warnings.push(`PoB2 tree.json failed (kept cached): ${err.message}`);
  }

  // 2. Gems.lua + Skills/*.lua
  logger('[sync] Fetching PoB2 Gems.lua and Skills/*.lua...');
  let gems = readJsonIfExists(path.join(genDir, 'gems.json'), []);
  try {
    const gemsLua = await fetchText(fetchFn, `${rawBase}/src/Data/Gems.lua`);
    const gemsMap = parseGemsLua(gemsLua);
    const skillsMap = new Map();
    for (const file of SKILL_LUA_FILES) {
      const lua = await fetchText(fetchFn, `${rawBase}/src/Data/Skills/${file}`);
      for (const [k, v] of parseSkillsLua(lua)) {
        skillsMap.set(k, v);
      }
    }
    const merged = mergeGemsAndSkills(gemsMap, skillsMap);
    if (!merged.length) throw new Error('Merged gems list is empty');
    gems = merged;
    writeJsonAtomic(path.join(genDir, 'gems.json'), gems);
  } catch (err) {
    warnings.push(`PoB2 Gems/Skills sync failed (kept cached): ${err.message}`);
  }

  // 3. TradeSiteStats.lua
  logger('[sync] Fetching PoB2 TradeSiteStats.lua...');
  let tradeStats = readJsonIfExists(path.join(genDir, 'trade-stats.json'), []);
  try {
    const lua = await fetchText(fetchFn, `${rawBase}/src/Data/TradeSiteStats.lua`);
    const parsed = parseTradeStatsLua(lua);
    if (!parsed.length) throw new Error('TradeSiteStats parsed 0 entries');
    tradeStats = parsed;
    writeJsonAtomic(path.join(genDir, 'trade-stats.json'), tradeStats);
  } catch (err) {
    warnings.push(`PoB2 TradeSiteStats failed (kept cached): ${err.message}`);
  }

  // 4. Uniques/*.lua
  logger('[sync] Fetching PoB2 Uniques/*.lua...');
  let uniques = readJsonIfExists(path.join(genDir, 'uniques.json'), []);
  try {
    let uniqueFiles = FALLBACK_UNIQUE_FILES;
    try {
      const list = await fetchJson(
        fetchFn,
        `https://api.github.com/repos/${POB_REPO}/contents/src/Data/Uniques?ref=${pobRef}`,
      );
      if (Array.isArray(list)) {
        uniqueFiles = list
          .filter((item) => item.type === 'file' && item.name.endsWith('.lua'))
          .map((item) => item.name);
      }
    } catch {
      // Fallback to static list if GitHub API is rate-limited
    }

    const collected = [];
    let failedUniqueFiles = 0;
    for (const fileName of uniqueFiles) {
      try {
        const lua = await fetchText(fetchFn, `${rawBase}/src/Data/Uniques/${fileName}`);
        const slot = fileName.replace(/\.lua$/, '');
        collected.push(...parseUniqueFileLua(lua, slot));
      } catch (err) {
        failedUniqueFiles++;
        warnings.push(`Unique file ${fileName} skipped: ${err.message}`);
      }
    }
    if (!collected.length) throw new Error('Parsed 0 uniques');
    if (failedUniqueFiles > 0 && uniques.length > 0) {
      warnings.push(`PoB2 Uniques had ${failedUniqueFiles} failed file(s); kept cached uniques.json`);
    } else {
      collected.sort((a, b) => a.name.localeCompare(b.name));
      uniques = collected;
      writeJsonAtomic(path.join(genDir, 'uniques.json'), uniques);
    }
  } catch (err) {
    warnings.push(`PoB2 Uniques failed (kept cached): ${err.message}`);
  }

  // 5. poe.ninja open build-index-state
  logger('[sync] Fetching poe.ninja open index state...');
  let ninjaStats = readJsonIfExists(path.join(genDir, 'ninja-stats.json'), null);
  let ninjaUpdated = false;
  try {
    const [indexState, buildIndexState] = await Promise.all([
      fetchJson(fetchFn, 'https://poe.ninja/poe2/api/data/index-state'),
      fetchJson(fetchFn, 'https://poe.ninja/poe2/api/data/build-index-state'),
    ]);
    ninjaStats = parseNinjaState(indexState, buildIndexState, leagueUrl);
    writeJsonAtomic(path.join(genDir, 'ninja-stats.json'), ninjaStats);
    ninjaUpdated = true;
  } catch (err) {
    warnings.push(`poe.ninja sync failed (kept cached): ${err.message}`);
  }

  // 6. maxroll.gg/poe2/build-guides
  logger('[sync] Fetching maxroll.gg/poe2/build-guides...');
  let metaGuides = readJsonIfExists(path.join(genDir, 'meta-guides.json'), null);
  let maxrollUpdated = false;
  try {
    const html = await fetchText(fetchFn, 'https://maxroll.gg/poe2/build-guides');
    const parsedGuides = parseMaxrollHtml(html, classes);
    if (!parsedGuides.length) throw new Error('Maxroll HTML yielded 0 guides');
    metaGuides = parsedGuides;
    writeJsonAtomic(path.join(genDir, 'meta-guides.json'), metaGuides);
    maxrollUpdated = true;
  } catch (err) {
    warnings.push(`maxroll.gg sync failed (kept cached): ${err.message}`);
  }

  const syncedAt = new Date().toISOString().slice(0, 10);
  const ascendanciesCount = classes.reduce((sum, c) => sum + (c.ascendancies?.length ?? 0), 0);
  const manifest = {
    syncedAt,
    pobRef,
    pobRelease,
    league: ninjaStats?.leagueName ?? 'Conquerors of Wraeclast',
    leagueUrl: ninjaStats?.leagueUrl ?? leagueUrl,
    counts: {
      classes: classes.length,
      ascendancies: ascendanciesCount,
      treeNodes: Object.keys(treeNodes).length,
      gems: gems.length,
      spiritGems: gems.filter((g) => g.kind === 'spirit').length,
      supportGems: gems.filter((g) => g.kind === 'support').length,
      tradeStats: tradeStats.length,
      uniques: uniques.length,
      metaGuides: metaGuides?.length ?? 0,
      metaGuides10: (metaGuides ?? []).filter((g) => g.isCurrent10).length,
    },
    warnings,
  };
  writeJsonAtomic(path.join(dataDir, 'manifest.json'), manifest);

  // 7. Render auto-generated skill references (NEVER touching SKILL.md or archetypes.md)
  const metaFresh = ninjaUpdated || maxrollUpdated;
  for (const cls of classes) {
    const refsDir = path.join(rootDir, '.opencode', 'skills', `poe2-${cls.slug}`, 'references');
    writeTextAtomic(path.join(refsDir, 'ascendancies.md'), renderAscendanciesMd(cls, treeNodes));
    const metaFilePath = path.join(refsDir, 'meta.md');
    if ((metaGuides || ninjaStats) && (metaFresh || !fs.existsSync(metaFilePath))) {
      writeTextAtomic(
        metaFilePath,
        renderMetaMd(cls, metaGuides ?? [], ninjaStats ?? {}, manifest),
      );
    }
  }

  logger(`[sync] Done. Classes: ${manifest.counts.classes}, Ascendancies: ${manifest.counts.ascendancies}, Gems: ${manifest.counts.gems}, Guides(1.0): ${manifest.counts.metaGuides10}/${manifest.counts.metaGuides}`);
  if (warnings.length) {
    logger(`[sync] Warnings (${warnings.length}):\n- ${warnings.join('\n- ')}`);
  }

  return manifest;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  runSync().catch((err) => {
    console.error('[sync] Fatal error:', err.message);
    process.exit(1);
  });
}
