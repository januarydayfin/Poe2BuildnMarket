import zlib from 'node:zlib';
import { XMLParser } from 'fast-xml-parser';
import { parseClipboardItem } from './item-parser.mjs';

function asArray(v) {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : [v];
}

export function decodePobCode(code) {
  const cleaned = String(code ?? '').trim();
  if (!cleaned) {
    throw new Error('Invalid PoB2 share code: empty input');
  }
  const normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  try {
    const buf = Buffer.from(padded, 'base64');
    if (buf.length < 4) throw new Error('decoded buffer too short');
    const xml = zlib.inflateSync(buf).toString('utf8');
    if (!xml.includes('<PathOfBuilding')) {
      throw new Error('decompressed payload is not a PathOfBuilding XML document');
    }
    return xml;
  } catch (err) {
    throw new Error(`Invalid PoB2 share code: ${err.message}`);
  }
}

export async function resolvePobbInUrl(rawUrl, fetchFn = globalThis.fetch) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl ?? '').trim());
  } catch {
    throw new Error('Only pobb.in URLs are allowed (invalid URL)');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only pobb.in URLs are allowed (invalid protocol)');
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'pobb.in' && host !== 'www.pobb.in') {
    throw new Error(`Only pobb.in URLs are allowed (got host "${host}")`);
  }
  const cleanPath = parsed.pathname.replace(/\/+$/, '').replace(/\/raw$/, '');
  if (!/^\/(?:u\/[A-Za-z0-9_-]{1,64}\/)?[A-Za-z0-9_-]{4,64}$/.test(cleanPath)) {
    throw new Error(`Invalid pobb.in build path "${parsed.pathname}"`);
  }
  const rawEndpoint = `https://pobb.in${cleanPath}/raw`;
  const res = await fetchFn(rawEndpoint, {
    headers: { 'User-Agent': 'Poe2BuildnMarket-Decoder/0.1' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${rawEndpoint}: HTTP ${res.status}`);
  }
  return (await res.text()).trim();
}

export function parsePobXml(xmlText, treeNodes = {}) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    trimValues: true,
    parseTagValue: false,
  });

  const doc = parser.parse(String(xmlText ?? ''));
  const root = doc.PathOfBuilding2 ?? doc.PathOfBuilding;
  if (!root) {
    throw new Error('Invalid PoB2 XML: missing <PathOfBuilding2> root element');
  }

  // 1. Build info & PlayerStats
  const buildEl = root.Build ?? {};
  const stats = {};
  for (const ps of asArray(buildEl.PlayerStat)) {
    const statName = ps?.['@_stat'];
    const statVal = ps?.['@_value'];
    if (statName !== undefined && statVal !== undefined) {
      const num = Number(statVal);
      stats[statName] = Number.isFinite(num) ? num : statVal;
    }
  }
  const mainSocketGroup = Number(buildEl['@_mainSocketGroup'] ?? 1);
  const build = {
    className: buildEl['@_className'] ?? 'Unknown',
    ascendClassName: buildEl['@_ascendClassName'] ?? 'None',
    level: Number(buildEl['@_level'] ?? 1),
    mainSocketGroup,
    stats,
  };

  // 2. Passive Tree
  const treeEl = root.Tree ?? {};
  const specs = asArray(treeEl.Spec);
  const activeSpecIdx = Math.max(0, Number(treeEl['@_activeSpec'] ?? 1) - 1);
  const spec = specs[activeSpecIdx] ?? specs[0] ?? {};
  const rawNodeIds = String(spec['@_nodes'] ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const ascendancyNodes = [];
  const keystones = [];
  const notables = [];
  let jewelSockets = 0;
  let smallNodesCount = 0;
  const unknownNodeIds = [];

  for (const id of rawNodeIds) {
    const node = treeNodes[id];
    if (!node) {
      unknownNodeIds.push(id);
      continue;
    }
    if (node.kind === 'ascendancy') ascendancyNodes.push({ id, name: node.name, stats: node.stats });
    else if (node.kind === 'keystone') keystones.push({ id, name: node.name, stats: node.stats });
    else if (node.kind === 'notable') notables.push({ id, name: node.name, stats: node.stats });
    else if (node.kind === 'jewel') jewelSockets++;
    else if (node.kind === 'small') smallNodesCount++;
  }

  const tree = {
    treeVersion: spec['@_treeVersion'] ?? 'unknown',
    totalNodes: rawNodeIds.length,
    ascendancyNodes,
    keystones,
    notables,
    jewelSockets,
    smallNodesCount,
    unknownNodeIds,
  };

  // 3. Skills
  const skillsEl = root.Skills ?? {};
  const skillSets = asArray(skillsEl.SkillSet);
  let skillList;
  if (skillSets.length > 0) {
    const activeSkillSetId = String(skillsEl['@_activeSkillSet'] ?? '1');
    const chosenSet =
      skillSets.find((s) => String(s['@_id']) === activeSkillSetId) ?? skillSets[0];
    skillList = asArray(chosenSet?.Skill);
  } else {
    skillList = asArray(skillsEl.Skill);
  }

  const skills = skillList.map((sk, i) => ({
    index: i + 1,
    isMainGroup: i + 1 === mainSocketGroup,
    enabled: String(sk['@_enabled'] ?? 'true') !== 'false',
    slot: sk['@_slot'] ?? null,
    label: sk['@_label'] ?? null,
    gems: asArray(sk.Gem).map((g) => ({
      name: g['@_nameSpec'] ?? g['@_skillId'] ?? 'Unknown',
      level: Number(g['@_level'] ?? 1),
      quality: Number(g['@_quality'] ?? 0),
      enabled: String(g['@_enabled'] ?? 'true') !== 'false',
    })),
  }));

  // 4. Items
  const itemsEl = root.Items ?? {};
  const itemMap = new Map();
  for (const it of asArray(itemsEl.Item)) {
    const id = String(it?.['@_id'] ?? '');
    const rawText = typeof it === 'string' ? it : it?.['#text'] ?? '';
    if (id && rawText.trim()) {
      itemMap.set(id, parseClipboardItem(rawText));
    }
  }

  const itemSets = asArray(itemsEl.ItemSet);
  let slotList;
  if (itemSets.length > 0) {
    const activeItemSetId = String(itemsEl['@_activeItemSet'] ?? '1');
    const chosenSet =
      itemSets.find((s) => String(s['@_id']) === activeItemSetId) ?? itemSets[0];
    slotList = asArray(chosenSet?.Slot);
  } else {
    slotList = asArray(itemsEl.Slot);
  }

  const items = [];
  for (const sl of slotList) {
    const itemId = String(sl?.['@_itemId'] ?? '0');
    if (!itemId || itemId === '0') continue;
    const item = itemMap.get(itemId);
    if (item) {
      items.push({ slot: sl['@_name'] ?? 'Unknown', itemId, item });
    }
  }

  return { build, tree, skills, items };
}

export function formatDecodedBuildMd(decoded) {
  const { build, tree, skills, items } = decoded;
  const lines = [
    `# PoB2 Build Summary: ${build.className} (${build.ascendClassName}) — Level ${build.level}`,
    '',
  ];

  const keyStats = [
    'Life',
    'EnergyShield',
    'Armour',
    'Evasion',
    'Spirit',
    'FireResist',
    'ColdResist',
    'LightningResist',
    'ChaosResist',
    'Str',
    'Dex',
    'Int',
    'FullDPS',
    'TotalDPS',
  ].filter((k) => build.stats[k] !== undefined);

  if (keyStats.length > 0) {
    lines.push('## Key Stats');
    for (const k of keyStats) lines.push(`- **${k}**: ${build.stats[k]}`);
    lines.push('');
  }

  lines.push(`## Passive Tree (version \`${tree.treeVersion}\`, ${tree.totalNodes} nodes)`);
  if (tree.ascendancyNodes.length) {
    lines.push(`- **Ascendancy:** ${tree.ascendancyNodes.map((n) => n.name).join(', ')}`);
  }
  if (tree.keystones.length) {
    lines.push(`- **Keystones:** ${tree.keystones.map((n) => n.name).join(', ')}`);
  }
  if (tree.notables.length) {
    lines.push(`- **Notables (${tree.notables.length}):** ${tree.notables.map((n) => n.name).join(', ')}`);
  }
  lines.push(`- **Jewel Sockets:** ${tree.jewelSockets}, **Small Nodes:** ${tree.smallNodesCount}`);
  if (tree.unknownNodeIds.length) {
    lines.push(`- **Unknown Node IDs:** ${tree.unknownNodeIds.join(', ')}`);
  }
  lines.push('');

  lines.push('## Skills');
  for (const grp of skills) {
    const tag = grp.isMainGroup ? ' [MAIN]' : '';
    const off = grp.enabled ? '' : ' (disabled)';
    const gemList = grp.gems
      .map((g) => `${g.name} (L${g.level}${g.quality ? `/Q${g.quality}` : ''}${g.enabled ? '' : ', off'})`)
      .join(' + ');
    lines.push(`- Group #${grp.index}${tag}${off}: ${gemList || '(empty)'}`);
  }
  lines.push('');

  lines.push('## Equipped Items');
  for (const entry of items) {
    const { item } = entry;
    const mods = [
      ...(item.enchantMods ?? []).map((m) => `[ench] ${m}`),
      ...(item.runeMods ?? []).map((m) => `[rune] ${m}`),
      ...(item.implicits ?? []).map((m) => `[imp] ${m}`),
      ...(item.explicits ?? []),
    ].join('; ');
    lines.push(`- **${entry.slot}**: ${item.name} (${item.baseType}, ${item.rarity ?? '?'}) — ${mods}`);
  }

  return lines.join('\n').trimEnd() + '\n';
}
