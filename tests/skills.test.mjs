import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const skillsDir = path.join(root, '.opencode', 'skills');

function parseFrontmatter(md) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md);
  if (!m) return null;
  const obj = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-zA-Z0-9_-]+):\s*(.+)$/.exec(line.trim());
    if (kv) obj[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '').trim();
  }
  return obj;
}

test('poe2-character-audit skill has valid frontmatter and diagnostic protocol', () => {
  const md = fs.readFileSync(path.join(skillsDir, 'poe2-character-audit', 'SKILL.md'), 'utf8');
  const fm = parseFrontmatter(md);
  assert.ok(fm?.name && fm?.description, 'frontmatter name/description required');
  for (const needle of [
    'scripts/decode-pob.mjs',
    'scripts/parse-item.mjs',
    'scripts/lookup.mjs',
    'compat',
    'poe2-market-gear',
  ]) {
    assert.ok(md.includes(needle), `poe2-character-audit missing ${needle}`);
  }
});

test('poe2-market-gear skill has valid frontmatter, MCP workflow, and teleport safety rules', () => {
  const md = fs.readFileSync(path.join(skillsDir, 'poe2-market-gear', 'SKILL.md'), 'utf8');
  const fm = parseFrontmatter(md);
  assert.ok(fm?.name && fm?.description, 'frontmatter name/description required');
  for (const needle of [
    'check_auth',
    'get_leagues',
    'get_filters',
    'search_items',
    'check_listing',
    'teleport',
    'scripts/lookup.mjs stat',
    'RATE_LIMITED',
  ]) {
    assert.ok(md.includes(needle), `poe2-market-gear missing ${needle}`);
  }
});
