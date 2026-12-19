function parseDamageRanges(value) {
  const ranges = [...String(value ?? '').matchAll(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/g)];
  let sumAvg = 0;
  for (const r of ranges) {
    sumAvg += (Number(r[1]) + Number(r[2])) / 2;
  }
  return sumAvg;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function cleanModLine(line) {
  return line
    .replace(/\{[^}]+\}/g, '')
    .replace(/\s*\((?:implicit|enchant|rune|crafted|fractured|desecrated|augmented)\)\s*$/i, '')
    .trim();
}

function parseInlineRequirements(line, requirements) {
  const levelMatch = /\bLevel\s*:?\s*(\d+)/i.exec(line);
  if (levelMatch) requirements.level = Number(levelMatch[1]);

  const strAfter = /\b(?:Str|Strength)\s*:\s*(\d+)/i.exec(line);
  const strBefore = /\b(\d+)\s+(?:Str|Strength)\b/i.exec(line);
  if (strAfter || strBefore) requirements.str = Number((strAfter ?? strBefore)[1]);

  const dexAfter = /\b(?:Dex|Dexterity)\s*:\s*(\d+)/i.exec(line);
  const dexBefore = /\b(\d+)\s+(?:Dex|Dexterity)\b/i.exec(line);
  if (dexAfter || dexBefore) requirements.dex = Number((dexAfter ?? dexBefore)[1]);

  const intAfter = /\b(?:Int|Intelligence)\s*:\s*(\d+)/i.exec(line);
  const intBefore = /\b(\d+)\s+(?:Int|Intelligence)\b/i.exec(line);
  if (intAfter || intBefore) requirements.int = Number((intAfter ?? intBefore)[1]);
}

function parsePobInternalItem(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let rarity = null;
  let idx = 0;
  if (/^Rarity:/i.test(lines[0] ?? '')) {
    const r = lines[0].replace(/^Rarity:\s*/i, '').trim();
    rarity = r.charAt(0).toUpperCase() + r.slice(1).toLowerCase();
    idx = 1;
  }

  let name = lines[idx] ?? '';
  let baseType = name;
  idx++;
  if (
    (rarity === 'Rare' || rarity === 'Unique') &&
    lines[idx] &&
    !/^(Item Class:|Item Level:|Quality:|LevelReq:|Implicits:|Sockets:|Armour|Evasion|Energy ?Shield|Unique ID:|Variant:|Radius:|Limited to:|League:|Source:|Catalyst:)/i.test(
      lines[idx],
    )
  ) {
    baseType = lines[idx];
    idx++;
  }

  let itemClass = null;
  let itemLevel = null;
  let quality = null;
  let sockets = null;
  const requirements = { level: null, str: null, dex: null, int: null };
  const properties = {};
  const implicits = [];
  const enchantMods = [];
  const runeMods = [];
  const explicits = [];
  const flags = {
    corrupted: false,
    fractured: false,
    desecrated: false,
    unidentified: false,
    mirrored: false,
  };

  const implicitsLineIdx = lines.findIndex((l, i) => i >= idx && /^Implicits:\s*\d+/i.test(l));
  let implicitsExpected = 0;
  let modStartIdx = idx;

  if (implicitsLineIdx !== -1) {
    const im = /^Implicits:\s*(\d+)/i.exec(lines[implicitsLineIdx]);
    implicitsExpected = im ? Number(im[1]) : 0;
    for (let i = idx; i < implicitsLineIdx; i++) {
      const line = lines[i];
      let m;
      if ((m = /^Item Class:\s*(.+)$/i.exec(line))) itemClass = m[1].trim();
      else if ((m = /^Item Level:\s*(\d+)/i.exec(line))) itemLevel = Number(m[1]);
      else if ((m = /^Quality(?:\s*\([^)]*\))?:\s*\+?(\d+)/i.exec(line))) quality = Number(m[1]);
      else if ((m = /^LevelReq:\s*(\d+)/i.exec(line))) requirements.level = Number(m[1]);
      else if ((m = /^Sockets:\s*(.+)$/i.exec(line))) sockets = m[1].trim();
      else if ((m = /^Armour:\s*(\d+)/i.exec(line))) properties.armour = Number(m[1]);
      else if ((m = /^Evasion(?: Rating)?:\s*(\d+)/i.exec(line))) properties.evasion = Number(m[1]);
      else if ((m = /^Energy Shield:\s*(\d+)/i.exec(line))) properties.energyShield = Number(m[1]);
      else if ((m = /^Spirit:\s*(\d+)/i.exec(line))) properties.spirit = Number(m[1]);
    }
    modStartIdx = implicitsLineIdx + 1;
  } else {
    while (modStartIdx < lines.length) {
      const line = lines[modStartIdx];
      let m;
      if ((m = /^Item Class:\s*(.+)$/i.exec(line))) itemClass = m[1].trim();
      else if ((m = /^Item Level:\s*(\d+)/i.exec(line))) itemLevel = Number(m[1]);
      else if ((m = /^Quality(?:\s*\([^)]*\))?:\s*\+?(\d+)/i.exec(line))) quality = Number(m[1]);
      else if ((m = /^LevelReq:\s*(\d+)/i.exec(line))) requirements.level = Number(m[1]);
      else if ((m = /^Sockets:\s*(.+)$/i.exec(line))) sockets = m[1].trim();
      else if ((m = /^Armour:\s*(\d+)/i.exec(line))) properties.armour = Number(m[1]);
      else if ((m = /^Evasion(?: Rating)?:\s*(\d+)/i.exec(line))) properties.evasion = Number(m[1]);
      else if ((m = /^Energy Shield:\s*(\d+)/i.exec(line))) properties.energyShield = Number(m[1]);
      else if ((m = /^Spirit:\s*(\d+)/i.exec(line))) properties.spirit = Number(m[1]);
      else if (
        /^(Unique ID:|Crafted:|Prefix:|Suffix:|Variant:|Selected Variant:|ArmourBasePercentile:|EvasionBasePercentile:|EnergyShieldBasePercentile:|Ward:|Rune:|Charm Slots:|League:|Source:|Catalyst:|Radius:|Limited to:)/i.test(
          line,
        )
      ) {
        // skip known PoB2 metadata header
      } else {
        break;
      }
      modStartIdx++;
    }
  }

  for (let i = modStartIdx; i < lines.length; i++) {
    const line = lines[i];
    if (/^Corrupted$/i.test(line)) {
      flags.corrupted = true;
      continue;
    }
    if (/^Desecrated$/i.test(line)) {
      flags.desecrated = true;
      continue;
    }
    if (/^Mirrored$/i.test(line)) {
      flags.mirrored = true;
      continue;
    }
    if (/^Unidentified$/i.test(line)) {
      flags.unidentified = true;
      continue;
    }
    if (/\{fractured\}|\(fractured\)/i.test(line)) flags.fractured = true;
    if (/\{desecrated\}|\(desecrated\)/i.test(line)) flags.desecrated = true;

    const cleaned = cleanModLine(line);
    if (!cleaned) continue;

    if (implicitsExpected > 0) {
      implicits.push(cleaned);
      implicitsExpected--;
    } else if (/\{enchant\}|\(enchant\)/i.test(line)) {
      enchantMods.push(cleaned);
    } else if (/\{rune\}|\(rune\)/i.test(line)) {
      runeMods.push(cleaned);
    } else {
      explicits.push(cleaned);
    }
  }

  return {
    itemClass,
    rarity,
    name,
    baseType,
    itemLevel,
    quality,
    requirements,
    sockets,
    runes: runeMods.length,
    properties,
    dps: null,
    implicits,
    enchantMods,
    runeMods,
    explicits,
    flags,
  };
}

export function parseClipboardItem(rawText) {
  const text = String(rawText ?? '').trim();
  if (!text) {
    throw new Error('Empty item text');
  }

  if (!text.includes('--------')) {
    return parsePobInternalItem(text);
  }

  const sections = text
    .split(/\r?\n-{4,}\r?\n/)
    .map((sec) =>
      sec
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    )
    .filter((sec) => sec.length > 0);

  let itemClass = null;
  let rarity = null;
  let name = '';
  let baseType = '';

  const header = sections[0] ?? [];
  const nameLines = [];
  for (const line of header) {
    let m;
    if ((m = /^Item Class:\s*(.+)$/i.exec(line))) {
      itemClass = m[1].trim();
    } else if ((m = /^Rarity:\s*(.+)$/i.exec(line))) {
      const r = m[1].trim();
      rarity = r.charAt(0).toUpperCase() + r.slice(1).toLowerCase();
    } else {
      nameLines.push(line);
    }
  }
  if (nameLines.length >= 2) {
    name = nameLines[0];
    baseType = nameLines[1];
  } else if (nameLines.length === 1) {
    name = nameLines[0];
    baseType = nameLines[0];
  }

  let itemLevel = null;
  let quality = null;
  let sockets = null;
  const requirements = { level: null, str: null, dex: null, int: null };
  const properties = {};
  const implicits = [];
  const enchantMods = [];
  const runeMods = [];
  const explicits = [];
  const flags = {
    corrupted: false,
    fractured: false,
    desecrated: false,
    unidentified: false,
    mirrored: false,
  };

  let physAvg = 0;
  let eleAvg = 0;
  let chaosAvg = 0;
  let aps = null;

  for (let sIdx = 1; sIdx < sections.length; sIdx++) {
    const sec = sections[sIdx];
    let m;

    if (sec.length === 1 && /^Corrupted$/i.test(sec[0])) {
      flags.corrupted = true;
      continue;
    }
    if (sec.length === 1 && /^Desecrated$/i.test(sec[0])) {
      flags.desecrated = true;
      continue;
    }
    if (sec.length === 1 && /^Unidentified$/i.test(sec[0])) {
      flags.unidentified = true;
      continue;
    }
    if (sec.length === 1 && /^Mirrored$/i.test(sec[0])) {
      flags.mirrored = true;
      continue;
    }
    if (sec.length === 1 && (m = /^Item Level:\s*(\d+)/i.exec(sec[0]))) {
      itemLevel = Number(m[1]);
      continue;
    }
    if (sec.length === 1 && (m = /^Sockets:\s*(.+)$/i.exec(sec[0]))) {
      sockets = m[1].trim();
      continue;
    }
    if (/^Requirements:/i.test(sec[0])) {
      for (const line of sec.slice(1)) {
        parseInlineRequirements(line, requirements);
      }
      continue;
    }
    if (sec.every((line) => /^Requires(?::|\s)/i.test(line))) {
      for (const line of sec) {
        parseInlineRequirements(line, requirements);
      }
      continue;
    }

    const isPropertySection = sec.every((line) =>
      /^(Quality(?:\s*\([^)]*\))?|Physical Damage|Elemental Damage|Fire Damage|Cold Damage|Lightning Damage|Chaos Damage|Critical Hit Chance|Attacks per Second|Weapon Range|Armour|Evasion Rating|Energy Shield|Block Chance|Chance to Block|Spirit|Reload Time|Charm Slots|Charges|Grants Skill|Limited to|Radius):/i.test(
        line,
      ) || /^(Recovers |Consumes |Currently has |Lasts |Requires(?::|\s))/i.test(line),
    );
    if (isPropertySection) {
      for (const line of sec) {
        if (/^Requires(?::|\s)/i.test(line)) {
          parseInlineRequirements(line, requirements);
        } else if ((m = /^Quality(?:\s*\([^)]*\))?:\s*\+?(\d+)%/i.exec(line))) {
          quality = Number(m[1]);
        } else if ((m = /^Physical Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.physicalDamage = val;
          physAvg += parseDamageRanges(val);
        } else if ((m = /^Elemental Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.elementalDamage = val;
          eleAvg += parseDamageRanges(val);
        } else if ((m = /^Fire Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.fireDamage = val;
          eleAvg += parseDamageRanges(val);
        } else if ((m = /^Cold Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.coldDamage = val;
          eleAvg += parseDamageRanges(val);
        } else if ((m = /^Lightning Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.lightningDamage = val;
          eleAvg += parseDamageRanges(val);
        } else if ((m = /^Chaos Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.chaosDamage = val;
          chaosAvg += parseDamageRanges(val);
        } else if ((m = /^Attacks per Second:\s*(\d+(?:\.\d+)?)/i.exec(line))) {
          aps = Number(m[1]);
          properties.attacksPerSecond = aps;
        } else if ((m = /^Critical Hit Chance:\s*(\d+(?:\.\d+)?)%/i.exec(line))) {
          properties.critChance = Number(m[1]);
        } else if ((m = /^Armour:\s*(\d+)/i.exec(line))) {
          properties.armour = Number(m[1]);
        } else if ((m = /^Evasion Rating:\s*(\d+)/i.exec(line))) {
          properties.evasion = Number(m[1]);
        } else if ((m = /^Energy Shield:\s*(\d+)/i.exec(line))) {
          properties.energyShield = Number(m[1]);
        } else if ((m = /^(?:Block Chance|Chance to Block):\s*(\d+)%/i.exec(line))) {
          properties.blockChance = Number(m[1]);
        } else if ((m = /^Spirit:\s*(\d+)/i.exec(line))) {
          properties.spirit = Number(m[1]);
        }
      }
      continue;
    }

    if (sec.every((l) => /^Place into /i.test(l) || /^Right click /i.test(l) || /^Note:/i.test(l))) {
      continue;
    }

    for (const line of sec) {
      if ((m = /^Item Level:\s*(\d+)/i.exec(line))) {
        itemLevel = Number(m[1]);
        continue;
      }
      if ((m = /^Sockets:\s*(.+)$/i.exec(line))) {
        sockets = m[1].trim();
        continue;
      }
      if (/^Requires(?::|\s)/i.test(line)) {
        parseInlineRequirements(line, requirements);
        continue;
      }
      if (/^Corrupted$/i.test(line)) {
        flags.corrupted = true;
        continue;
      }
      if (/^Desecrated$/i.test(line)) {
        flags.desecrated = true;
        continue;
      }
      if (/\(fractured\)/i.test(line)) flags.fractured = true;
      if (/\(desecrated\)/i.test(line)) flags.desecrated = true;

      if (/\(rune\)$/i.test(line)) {
        runeMods.push(cleanModLine(line));
      } else if (/\(enchant\)$/i.test(line)) {
        enchantMods.push(cleanModLine(line));
      } else if (/\(implicit\)$/i.test(line)) {
        implicits.push(cleanModLine(line));
      } else {
        explicits.push(cleanModLine(line));
      }
    }
  }

  let dps = null;
  if (aps !== null && (physAvg > 0 || eleAvg > 0 || chaosAvg > 0)) {
    const physical = round2(physAvg * aps);
    const elemental = round2(eleAvg * aps);
    const chaos = round2(chaosAvg * aps);
    dps = {
      physical,
      elemental,
      chaos,
      total: round2(physical + elemental + chaos),
    };
  }

  return {
    itemClass,
    rarity,
    name,
    baseType,
    itemLevel,
    quality,
    requirements,
    sockets,
    runes: runeMods.length,
    properties,
    dps,
    implicits,
    enchantMods,
    runeMods,
    explicits,
    flags,
  };
}
