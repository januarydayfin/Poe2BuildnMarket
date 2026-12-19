export function toSlug(name) {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseTreeJson(treeObj) {
  const classes = (treeObj?.classes ?? []).map((cls) => ({
    slug: toSlug(cls.name),
    name: cls.name,
    baseStr: cls.base_str ?? 0,
    baseDex: cls.base_dex ?? 0,
    baseInt: cls.base_int ?? 0,
    ascendancies: (cls.ascendancies ?? []).map((asc) => {
      const entry = {
        id: asc.id ?? asc.name,
        name: asc.name ?? asc.id,
        slug: toSlug(asc.name ?? asc.id),
      };
      if (asc.replace) entry.replaces = asc.replace;
      if (asc.replaceBy) entry.replacedBy = asc.replaceBy;
      return entry;
    }),
  }));

  const treeNodes = {};
  for (const [key, node] of Object.entries(treeObj?.nodes ?? {})) {
    if (!/^\d+$/.test(key) || !node) continue;
    let kind = 'small';
    if (node.isKeystone) kind = 'keystone';
    else if (node.isAscendancyStart) kind = 'ascendancyStart';
    else if (node.ascendancyName) kind = 'ascendancy';
    else if (node.isJewelSocket) kind = 'jewel';
    else if (node.isNotable) kind = 'notable';

    treeNodes[key] = {
      id: key,
      name: node.name ?? '',
      kind,
      isNotable: Boolean(node.isNotable),
      ascendancy: node.ascendancyName ?? null,
      stats: Array.isArray(node.stats) ? node.stats : [],
    };
  }

  return { classes, treeNodes };
}

function unescapeLuaString(raw) {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, '\\');
}

function findMatchingBrace(text, openIdx) {
  let depth = 0;
  let inString = null;
  for (let i = openIdx; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === inString) inString = null;
      continue;
    }
    if (ch === '-' && text[i + 1] === '-') {
      const nl = text.indexOf('\n', i + 2);
      if (nl === -1) return -1;
      i = nl;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function extractBalancedTable(block, fieldName) {
  const re = new RegExp(`(?:^|[\\s,{])${fieldName}\\s*=\\s*\\{`, 'm');
  const m = re.exec(block);
  if (!m) return null;
  const openIdx = m.index + m[0].lastIndexOf('{');
  const closeIdx = findMatchingBrace(block, openIdx);
  if (closeIdx === -1) return null;
  return block.slice(openIdx + 1, closeIdx);
}

function extractStringField(block, fieldName) {
  const re = new RegExp(`(?:^|\\n)\\s*${fieldName}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`, 'm');
  const m = re.exec(block);
  return m ? unescapeLuaString(m[1]) : null;
}

function extractNumberField(block, fieldName) {
  const re = new RegExp(`(?:^|\\n)\\s*${fieldName}\\s*=\\s*(-?\\d+(?:\\.\\d+)?)`, 'm');
  const m = re.exec(block);
  return m ? Number(m[1]) : null;
}

function extractBooleanField(block, fieldName) {
  const re = new RegExp(`(?:^|\\n)\\s*${fieldName}\\s*=\\s*(true|false)`, 'm');
  const m = re.exec(block);
  return m ? m[1] === 'true' : null;
}

function extractTrueKeys(tableBody) {
  if (!tableBody) return [];
  const keys = [];
  const re = /(?:\[\s*"([^"]+)"\s*\]|\[\s*SkillType\.([A-Za-z0-9_]+)\s*\]|([A-Za-z_][A-Za-z0-9_]*))\s*=\s*true/g;
  let m;
  while ((m = re.exec(tableBody)) !== null) {
    keys.push(m[1] ?? m[2] ?? m[3]);
  }
  return keys;
}

function extractSkillTypeList(tableBody) {
  if (!tableBody) return [];
  const list = [];
  const re = /SkillType\.([A-Za-z0-9_]+)/g;
  let m;
  while ((m = re.exec(tableBody)) !== null) {
    list.push(m[1]);
  }
  return list;
}

function extractStringList(tableBody) {
  if (!tableBody) return [];
  const list = [];
  const re = /"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(tableBody)) !== null) {
    list.push(unescapeLuaString(m[1]));
  }
  return list;
}

export function parseGemsLua(luaText) {
  const map = new Map();
  const headerRe = /\["([^"]+)"\]\s*=\s*\{/g;
  let m;
  while ((m = headerRe.exec(luaText)) !== null) {
    const key = m[1];
    if (!key.startsWith('Metadata/')) continue;
    const openIdx = m.index + m[0].lastIndexOf('{');
    const closeIdx = findMatchingBrace(luaText, openIdx);
    if (closeIdx === -1) continue;
    const body = luaText.slice(openIdx + 1, closeIdx);
    const name = extractStringField(body, 'name');
    if (!name) {
      headerRe.lastIndex = closeIdx + 1;
      continue;
    }
    const tagsBody = extractBalancedTable(body, 'tags');
    map.set(key, {
      gameId: key,
      name,
      baseTypeName: extractStringField(body, 'baseTypeName') ?? name,
      variantId: extractStringField(body, 'variantId'),
      grantedEffectId: extractStringField(body, 'grantedEffectId'),
      gemType: extractStringField(body, 'gemType'),
      tags: extractTrueKeys(tagsBody),
      tagString: extractStringField(body, 'tagString') ?? '',
      weaponRequirements: extractStringField(body, 'weaponRequirements'),
      reqStr: extractNumberField(body, 'reqStr') ?? 0,
      reqDex: extractNumberField(body, 'reqDex') ?? 0,
      reqInt: extractNumberField(body, 'reqInt') ?? 0,
      tier: extractNumberField(body, 'Tier') ?? 0,
      naturalMaxLevel: extractNumberField(body, 'naturalMaxLevel') ?? 20,
    });
    headerRe.lastIndex = closeIdx + 1;
  }
  return map;
}

export function parseSkillsLua(luaText) {
  const map = new Map();
  const headerRe = /skills\["([^"]+)"\]\s*=\s*\{/g;
  let m;
  while ((m = headerRe.exec(luaText)) !== null) {
    const id = m[1];
    const openIdx = m.index + m[0].lastIndexOf('{');
    const closeIdx = findMatchingBrace(luaText, openIdx);
    if (closeIdx === -1) continue;
    const body = luaText.slice(openIdx + 1, closeIdx);
    const levelsBody = extractBalancedTable(body, 'levels');
    let spiritReservationFlat = null;
    if (levelsBody) {
      const spiritMatch = /spiritReservationFlat\s*=\s*(\d+(?:\.\d+)?)/.exec(levelsBody);
      if (spiritMatch) spiritReservationFlat = Number(spiritMatch[1]);
    }

    map.set(id, {
      id,
      name: extractStringField(body, 'name') ?? id,
      description: extractStringField(body, 'description') ?? '',
      support: extractBooleanField(body, 'support') === true,
      skillTypes: extractTrueKeys(extractBalancedTable(body, 'skillTypes')),
      weaponTypes: extractTrueKeys(extractBalancedTable(body, 'weaponTypes')),
      requireSkillTypes: extractSkillTypeList(extractBalancedTable(body, 'requireSkillTypes')),
      excludeSkillTypes: extractSkillTypeList(extractBalancedTable(body, 'excludeSkillTypes')),
      addSkillTypes: extractSkillTypeList(extractBalancedTable(body, 'addSkillTypes')),
      gemFamily: extractStringList(extractBalancedTable(body, 'gemFamily')),
      spiritReservationFlat,
    });
    headerRe.lastIndex = closeIdx + 1;
  }
  return map;
}

export function mergeGemsAndSkills(gemsMap, skillsMap) {
  const records = [];
  for (const gem of gemsMap.values()) {
    const skill = gem.grantedEffectId ? skillsMap.get(gem.grantedEffectId) : null;
    const isSupport =
      skill?.support === true ||
      gem.gemType === 'Support' ||
      gem.tags.includes('support');
    const spiritReservationFlat = skill?.spiritReservationFlat ?? null;
    const isSpirit =
      !isSupport &&
      (spiritReservationFlat !== null ||
        skill?.skillTypes?.includes('HasReservation') ||
        (gem.tags.includes('persistent') && gem.tags.includes('buff')));

    const kind = isSupport ? 'support' : isSpirit ? 'spirit' : 'active';
    records.push({
      gameId: gem.gameId,
      grantedEffectId: gem.grantedEffectId,
      name: gem.name,
      kind,
      gemType: gem.gemType,
      tags: gem.tags,
      tagString: gem.tagString,
      weaponRequirements: gem.weaponRequirements ?? null,
      weaponTypes: skill?.weaponTypes ?? [],
      reqStr: gem.reqStr,
      reqDex: gem.reqDex,
      reqInt: gem.reqInt,
      tier: gem.tier,
      spiritReservationFlat,
      description: skill?.description ?? '',
      skillTypes: skill?.skillTypes ?? [],
      requireSkillTypes: skill?.requireSkillTypes ?? [],
      excludeSkillTypes: skill?.excludeSkillTypes ?? [],
      gemFamily: skill?.gemFamily ?? [],
    });
  }
  records.sort((a, b) => a.name.localeCompare(b.name));
  return records;
}

export function parseTradeStatsLua(luaText) {
  const results = [];
  const entryRe = /\{\s*\["id"\]\s*=\s*"((?:[^"\\]|\\.)*)"\s*,\s*\["text"\]\s*=\s*"((?:[^"\\]|\\.)*)"\s*,\s*\["type"\]\s*=\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = entryRe.exec(luaText)) !== null) {
    results.push({
      id: unescapeLuaString(m[1]),
      text: unescapeLuaString(m[2]),
      type: unescapeLuaString(m[3]),
    });
  }
  return results;
}

export function parseUniqueFileLua(luaText, slot) {
  const uniques = [];
  const blockRe = /\[\[([\s\S]*?)\]\]/g;
  let m;
  while ((m = blockRe.exec(luaText)) !== null) {
    const lines = m[1]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) continue;
    const name = lines[0];
    const baseType = lines[1];

    const variants = [];
    for (let i = 2; i < lines.length; i++) {
      const vm = /^Variant:\s*(.+)$/.exec(lines[i]);
      if (vm) variants.push(vm[1].trim());
    }
    let targetVariant = null;
    if (variants.length > 0) {
      const currentIdx = variants.findIndex((v) => /current/i.test(v));
      targetVariant = currentIdx !== -1 ? currentIdx + 1 : variants.length;
    }

    const mods = [];
    for (let i = 2; i < lines.length; i++) {
      let line = lines[i];
      if (
        /^(Variant:|Selected Variant:|Implicits:|League:|Source:|Requires |LevelReq:|Sockets:|Quality:|Armour:|Evasion:|Energy Shield:|Has Alt Variant|Alt Variant)/i.test(
          line,
        )
      ) {
        continue;
      }
      const varTag = /\{variant:([0-9,]+)\}/.exec(line);
      if (varTag && targetVariant !== null) {
        const allowed = varTag[1].split(',').map((n) => Number(n.trim()));
        if (!allowed.includes(targetVariant)) continue;
      }
      line = line.replace(/\{[^}]+\}/g, '').trim();
      if (line) mods.push(line);
    }

    uniques.push({ name, baseType, slot, mods });
  }
  return uniques;
}
