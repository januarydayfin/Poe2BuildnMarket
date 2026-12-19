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
    !/^(Item Level:|Quality:|LevelReq:|Implicits:|Sockets:|Armour:|Evasion:|Energy Shield:|Unique ID:|Variant:|Radius:|Limited to:)/i.test(
      lines[idx],
    )
  ) {
    baseType = lines[idx];
    idx++;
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

  let implicitsExpected = 0;
  let inMods = false;

  for (; idx < lines.length; idx++) {
    const line = lines[idx];
    if (!inMods) {
      if (/^Implicits:\s*(\d+)/i.test(line)) {
        implicitsExpected = Number(RegExp.$1);
        inMods = true;
        continue;
      }
      if (/^Item Level:\s*(\d+)/i.test(line)) {
        itemLevel = Number(RegExp.$1);
        continue;
      }
      if (/^Quality:\s*\+?(\d+)/i.test(line)) {
        quality = Number(RegExp.$1);
        continue;
      }
      if (/^LevelReq:\s*(\d+)/i.test(line)) {
        requirements.level = Number(RegExp.$1);
        continue;
      }
      if (/^Sockets:\s*(.+)/i.test(line)) {
        sockets = RegExp.$1.trim();
        continue;
      }
      if (/^(Unique ID:|Crafted:|Prefix:|Suffix:|Variant:|Selected Variant:|Armour:|Evasion:|Energy Shield:|Ward:|Spirit:|Rune:|Charm Slots:)/i.test(line)) {
        continue;
      }
      // If no Implicits header was encountered, treat remaining lines as explicit mods
      inMods = true;
    }

    if (/^Corrupted$/i.test(line)) {
      flags.corrupted = true;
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
    itemClass: null,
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
    if (/^Item Class:\s*(.+)$/i.test(line)) {
      itemClass = RegExp.$1.trim();
    } else if (/^Rarity:\s*(.+)$/i.test(line)) {
      const r = RegExp.$1.trim();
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

    if (sec.length === 1 && /^Corrupted$/i.test(sec[0])) {
      flags.corrupted = true;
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
    if (sec.length === 1 && /^Item Level:\s*(\d+)/i.test(sec[0])) {
      itemLevel = Number(RegExp.$1);
      continue;
    }
    if (sec.length === 1 && /^Sockets:\s*(.+)$/i.test(sec[0])) {
      sockets = RegExp.$1.trim();
      continue;
    }
    if (/^Requirements:/i.test(sec[0])) {
      for (const line of sec.slice(1)) {
        if (/^Level:\s*(\d+)/i.test(line)) requirements.level = Number(RegExp.$1);
        else if (/^(?:Str|Strength):\s*(\d+)/i.test(line)) requirements.str = Number(RegExp.$1);
        else if (/^(?:Dex|Dexterity):\s*(\d+)/i.test(line)) requirements.dex = Number(RegExp.$1);
        else if (/^(?:Int|Intelligence):\s*(\d+)/i.test(line)) requirements.int = Number(RegExp.$1);
      }
      continue;
    }

    // Properties block detection (weapons/armour/shield/flask)
    const isPropertySection = sec.every((line) =>
      /^(Quality|Physical Damage|Elemental Damage|Chaos Damage|Critical Hit Chance|Attacks per Second|Weapon Range|Armour|Evasion Rating|Energy Shield|Block Chance|Spirit|Reload Time|Charm Slots|Recovers |Consumes |Charges|Grants Skill|Limited to|Radius):/i.test(
        line,
      ) || /^Requires /i.test(line),
    );
    if (isPropertySection) {
      for (const line of sec) {
        let m;
        if ((m = /^Quality:\s*\+?(\d+)%/i.exec(line))) quality = Number(m[1]);
        else if ((m = /^Physical Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.physicalDamage = val;
          physAvg = parseDamageRanges(val);
        } else if ((m = /^Elemental Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.elementalDamage = val;
          eleAvg = parseDamageRanges(val);
        } else if ((m = /^Chaos Damage:\s*(.+)$/i.exec(line))) {
          const val = m[1].replace(/\s*\(augmented\)/gi, '').trim();
          properties.chaosDamage = val;
          chaosAvg = parseDamageRanges(val);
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
        } else if ((m = /^Block Chance:\s*(\d+)%/i.exec(line))) {
          properties.blockChance = Number(m[1]);
        } else if ((m = /^Spirit:\s*(\d+)/i.exec(line))) {
          properties.spirit = Number(m[1]);
        }
      }
      continue;
    }

    // Flavor text / note / guidance lines
    if (sec.every((l) => /^Place into /i.test(l) || /^Right click /i.test(l) || /^Note:/i.test(l))) {
      continue;
    }

    // Mod sections
    for (const line of sec) {
      if (/^Item Level:\s*(\d+)/i.test(line)) {
        itemLevel = Number(RegExp.$1);
        continue;
      }
      if (/^Sockets:\s*(.+)$/i.test(line)) {
        sockets = RegExp.$1.trim();
        continue;
      }
      if (/^Corrupted$/i.test(line)) {
        flags.corrupted = true;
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
