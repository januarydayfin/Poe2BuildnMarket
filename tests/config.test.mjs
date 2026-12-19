import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { configureMcp } from '../scripts/configure-mcp.mjs';

const root = path.resolve(import.meta.dirname, '..');

test('opencode.example.json has valid portable poe2-trade MCP template', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'opencode.example.json'), 'utf8'));
  assert.equal(cfg.$schema, 'https://opencode.ai/config.json');
  const srv = cfg.mcp?.servers?.['poe2-trade'];
  assert.ok(srv, 'poe2-trade server missing');
  assert.equal(srv.type, 'local');
  assert.equal(srv.command.length, 2);
  assert.equal(srv.environment?.POE2_BROWSER, 'extension');
});

test('local opencode.json (when present) connects poe2-trade MCP cleanly', () => {
  const localPath = path.join(root, 'opencode.json');
  if (!fs.existsSync(localPath)) return;
  const cfg = JSON.parse(fs.readFileSync(localPath, 'utf8'));
  assert.equal(cfg.$schema, 'https://opencode.ai/config.json');
  const srv = cfg.mcp?.servers?.['poe2-trade'];
  assert.ok(srv, 'poe2-trade server missing');
  assert.equal(srv.type, 'local');
  assert.ok(srv.command[1].endsWith(path.join('poe2-trade-mcp', 'dist', 'main.js')));
  assert.equal(srv.environment?.POE2_BROWSER, 'extension');
});

test('AGENTS.md, README.md, and docs/agent-install.md document skills, MCP repo, and end-to-end agent install', () => {
  const agents = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
  for (const needle of [
    'Conquerors of Wraeclast',
    'poe2-character-audit',
    'poe2-market-gear',
    'scripts/lookup.mjs',
    'teleport',
    'check_listing',
    'docs/agent-install.md',
  ]) {
    assert.ok(agents.includes(needle), `AGENTS.md missing ${needle}`);
  }

  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  for (const needle of [
    'https://github.com/januarydayfin/poe2-trade-mcp',
    'docs/agent-install.md',
    'npm run configure-mcp',
    'npm run sync',
    'poe2-character-audit',
    'poe2-market-gear',
  ]) {
    assert.ok(readme.includes(needle), `README.md missing ${needle}`);
  }

  const installDoc = fs.readFileSync(path.join(root, 'docs', 'agent-install.md'), 'utf8');
  for (const needle of [
    'https://github.com/januarydayfin/poe2-trade-mcp',
    'https://github.com/januarydayfin/Poe2BuildnMarket',
    './setup.sh',
    '.\\setup.cmd',
    'configure-mcp',
    'check_auth',
    'SIGNED_IN',
    'Открыть рынок',
    'CONNECT_EXTENSION',
    'WSL',
  ]) {
    assert.ok(installDoc.includes(needle), `docs/agent-install.md missing ${needle}`);
  }
});

test('configureMcp writes opencode.json and .mcp.json, preserves unrelated keys, backs up existing config, and validates dist/main.js', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-cfg-'));
  try {
    const projectDir = path.join(tmp, 'Poe2BuildnMarket');
    const mcpDir = path.join(tmp, 'poe2-trade-mcp');
    fs.mkdirSync(projectDir, { recursive: true });
    fs.mkdirSync(path.join(mcpDir, 'dist'), { recursive: true });
    fs.writeFileSync(path.join(mcpDir, 'dist', 'main.js'), '// stub\n');

    // Existing opencode.json with unrelated key should be preserved + backed up
    fs.writeFileSync(
      path.join(projectDir, 'opencode.json'),
      JSON.stringify({ $schema: 'https://opencode.ai/config.json', model: 'keep-me' }, null, 2),
    );

    const res = configureMcp({
      projectDir,
      mcpDir,
      client: 'opencode',
      nodePath: '/usr/local/bin/node',
    });

    assert.ok(res.backupPath && fs.existsSync(res.backupPath), 'expected backup file');
    const written = JSON.parse(fs.readFileSync(path.join(projectDir, 'opencode.json'), 'utf8'));
    assert.equal(written.model, 'keep-me');
    assert.deepEqual(written.mcp.servers['poe2-trade'].command, [
      '/usr/local/bin/node',
      path.join(mcpDir, 'dist', 'main.js'),
    ]);

    // Claude Code client writes .mcp.json
    const claudeRes = configureMcp({
      projectDir,
      mcpDir,
      client: 'claude-code',
      nodePath: '/usr/local/bin/node',
    });
    assert.equal(claudeRes.configPath, path.join(projectDir, '.mcp.json'));
    const claudeCfg = JSON.parse(fs.readFileSync(path.join(projectDir, '.mcp.json'), 'utf8'));
    assert.equal(claudeCfg.mcpServers['poe2-trade'].command, '/usr/local/bin/node');
    assert.deepEqual(claudeCfg.mcpServers['poe2-trade'].args, [path.join(mcpDir, 'dist', 'main.js')]);

    // Missing dist/main.js throws a clear error
    assert.throws(
      () => configureMcp({ projectDir, mcpDir: path.join(tmp, 'missing-mcp'), client: 'opencode' }),
      /dist[\/\\]main\.js/,
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
