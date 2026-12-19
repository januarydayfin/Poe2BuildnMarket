import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('opencode.json connects local poe2-trade MCP cleanly', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'opencode.json'), 'utf8'));
  assert.equal(cfg.$schema, 'https://opencode.ai/config.json');
  const srv = cfg.mcp?.servers?.['poe2-trade'];
  assert.ok(srv, 'poe2-trade server missing');
  assert.equal(srv.type, 'local');
  assert.deepEqual(srv.command, [
    '/opt/homebrew/Cellar/node/26.0.0/bin/node',
    '/Users/krayman/Project/poe2-trade-mcp/dist/main.js',
  ]);
  assert.equal(srv.environment?.POE2_BROWSER, 'extension');
});

test('AGENTS.md enforces routing, 1.0 anti-hallucination, and trade safety', () => {
  const md = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
  for (const needle of [
    'Conquerors of Wraeclast',
    'poe2-character-audit',
    'poe2-market-gear',
    'scripts/lookup.mjs',
    'teleport',
    'check_listing',
  ]) {
    assert.ok(md.includes(needle), `AGENTS.md missing ${needle}`);
  }
});
