import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkSupportCompat } from './lib/compat.mjs';

function loadJson(dataDir, name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
}

function rankMatches(items, query, getPrimary, getSecondary = () => '') {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return items;
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = [];

  for (const item of items) {
    const primary = String(getPrimary(item) ?? '').toLowerCase();
    const secondary = String(getSecondary(item) ?? '').toLowerCase();
    const combined = `${primary} ${secondary}`;

    let score = 0;
    if (primary === q) score = 100;
    else if (primary.startsWith(q)) score = 80;
    else if (primary.includes(q)) score = 60;
    else if (tokens.every((t) => primary.includes(t))) score = 50;
    else if (secondary.includes(q)) score = 35;
    else if (tokens.every((t) => combined.includes(t))) score = 20;

    if (score > 0) scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || String(getPrimary(a.item)).localeCompare(String(getPrimary(b.item))));
  return scored.map((s) => s.item);
}

function parseArgs(rawArgs) {
  const args = [...rawArgs];
  let limit = 10;
  const limitIdx = args.indexOf('--limit');
  if (limitIdx !== -1 && args[limitIdx + 1]) {
    const parsed = Number(args[limitIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) limit = parsed;
    args.splice(limitIdx, 2);
  }
  return { cmd: args[0], rest: args.slice(1), limit };
}

export function runLookup(
  rawArgs,
  dataDir = path.resolve(import.meta.dirname, '..', 'data', 'generated'),
) {
  const { cmd, rest, limit } = parseArgs(rawArgs);

  if (cmd === 'gem') {
    const q = rest.join(' ');
    const gems = loadJson(dataDir, 'gems.json');
    const matches = rankMatches(
      gems,
      q,
      (g) => g.name,
      (g) => `${g.kind} ${g.tagString} ${g.weaponRequirements ?? ''} ${(g.gemFamily ?? []).join(' ')} ${g.description}`,
    ).slice(0, limit);
    return { command: 'gem', query: q, count: matches.length, matches };
  }

  if (cmd === 'compat') {
    const [skillQuery, supportQuery] = rest;
    if (!skillQuery || !supportQuery) {
      return { command: 'compat', error: 'Usage: lookup.mjs compat "<skill>" "<support>"' };
    }
    const gems = loadJson(dataDir, 'gems.json');
    const skillCandidates = rankMatches(
      gems.filter((g) => g.kind !== 'support'),
      skillQuery,
      (g) => g.name,
    );
    const supportCandidates = rankMatches(
      gems.filter((g) => g.kind === 'support'),
      supportQuery,
      (g) => g.name,
    );
    const skill = skillCandidates[0] ?? null;
    const support = supportCandidates[0] ?? null;
    const result = checkSupportCompat(skill, support);
    return {
      command: 'compat',
      skill: skill ? { name: skill.name, kind: skill.kind, weaponRequirements: skill.weaponRequirements, spiritReservationFlat: skill.spiritReservationFlat, skillTypes: skill.skillTypes } : null,
      support: support ? { name: support.name, requireSkillTypes: support.requireSkillTypes, excludeSkillTypes: support.excludeSkillTypes, gemFamily: support.gemFamily } : null,
      ...result,
    };
  }

  if (cmd === 'node') {
    const q = rest.join(' ');
    const treeNodes = Object.values(loadJson(dataDir, 'tree-nodes.json'));
    const matches = rankMatches(
      treeNodes,
      q,
      (n) => n.name,
      (n) => `${n.kind} ${n.ascendancy ?? ''} ${(n.stats ?? []).join(' ')}`,
    ).slice(0, limit);
    return { command: 'node', query: q, count: matches.length, matches };
  }

  if (cmd === 'unique') {
    const q = rest.join(' ');
    const uniques = loadJson(dataDir, 'uniques.json');
    const matches = rankMatches(
      uniques,
      q,
      (u) => u.name,
      (u) => `${u.baseType} ${u.slot} ${(u.mods ?? []).join(' ')}`,
    ).slice(0, limit);
    return { command: 'unique', query: q, count: matches.length, matches };
  }

  if (cmd === 'stat') {
    const q = rest.join(' ');
    const stats = loadJson(dataDir, 'trade-stats.json');
    const matches = rankMatches(
      stats,
      q,
      (s) => s.text,
      (s) => `${s.type} ${s.id}`,
    ).slice(0, limit);
    return { command: 'stat', query: q, count: matches.length, matches };
  }

  if (cmd === 'class') {
    const q = rest.join(' ').trim().toLowerCase();
    const classes = loadJson(dataDir, 'classes.json');
    const guides = loadJson(dataDir, 'meta-guides.json');
    const ninja = loadJson(dataDir, 'ninja-stats.json');

    const cls =
      classes.find((c) => c.slug === q || c.name.toLowerCase() === q) ??
      classes.find((c) => (c.ascendancies ?? []).some((a) => a.slug === q || a.name.toLowerCase() === q)) ??
      null;

    if (!cls) {
      return { command: 'class', query: q, error: 'Class not found', available: classes.map((c) => c.slug) };
    }
    const ascNames = new Set(cls.ascendancies.map((a) => a.name));
    return {
      command: 'class',
      class: cls,
      ninjaTopAscendancies: (ninja?.topAscendancies ?? []).filter((a) => ascNames.has(a.name)),
      guides10: guides.filter((g) => g.classSlug === cls.slug && g.isCurrent10),
    };
  }

  return {
    error: 'Unknown command. Use: gem | compat | node | unique | stat | class',
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const out = runLookup(process.argv.slice(2));
  console.log(JSON.stringify(out, null, 2));
  if (out.error) process.exit(1);
}
