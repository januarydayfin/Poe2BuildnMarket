import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function readExistingJson(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Root JSON value must be an object');
    }
    return parsed;
  } catch (err) {
    throw new Error(`Cannot parse existing ${filePath} as strict JSON (JSONC comments are not supported): ${err.message}`);
  }
}

export function configureMcp({
  projectDir = path.resolve(import.meta.dirname, '..'),
  mcpDir = path.resolve(import.meta.dirname, '..', '..', 'poe2-trade-mcp'),
  client = 'opencode',
  nodePath = process.execPath,
  dryRun = false,
} = {}) {
  const resolvedProject = path.resolve(projectDir);
  const resolvedMcp = path.resolve(mcpDir);
  const entryPath = path.join(resolvedMcp, 'dist', 'main.js');

  if (!fs.existsSync(entryPath)) {
    throw new Error(
      `Missing ${entryPath}. First install and build poe2-trade-mcp (./setup.sh on macOS or .\\setup.cmd on Windows, or npm ci && npm run build in ${resolvedMcp}).`,
    );
  }

  let configPath;
  let buildConfig;

  if (client === 'opencode') {
    configPath = path.join(resolvedProject, 'opencode.json');
    buildConfig = (existing) => ({
      $schema: existing.$schema ?? 'https://opencode.ai/config.json',
      ...existing,
      mcp: {
        ...(existing.mcp ?? {}),
        servers: {
          ...(existing.mcp?.servers ?? {}),
          'poe2-trade': {
            type: 'local',
            command: [nodePath, entryPath],
            environment: {
              POE2_BROWSER: 'extension',
            },
          },
        },
      },
    });
  } else if (client === 'claude-code') {
    configPath = path.join(resolvedProject, '.mcp.json');
    buildConfig = (existing) => ({
      ...existing,
      mcpServers: {
        ...(existing.mcpServers ?? {}),
        'poe2-trade': {
          command: nodePath,
          args: [entryPath],
          env: {
            POE2_BROWSER: 'extension',
          },
        },
      },
    });
  } else {
    throw new Error(`Unsupported --client "${client}". Use "opencode" or "claude-code".`);
  }

  const existing = readExistingJson(configPath);
  const nextConfig = buildConfig(existing);
  const serialized = JSON.stringify(nextConfig, null, 2) + '\n';

  let backupPath = null;
  if (!dryRun) {
    if (fs.existsSync(configPath)) {
      backupPath = `${configPath}.bak-${timestamp()}`;
      fs.copyFileSync(configPath, backupPath);
    }
    const tmpPath = `${configPath}.tmp-${process.pid}`;
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, configPath);
  }

  return {
    client,
    configPath,
    backupPath,
    nodePath,
    entryPath,
    dryRun,
    config: nextConfig,
  };
}

function parseCliArgs(args) {
  const getFlag = (name) => {
    const i = args.indexOf(name);
    return i !== -1 ? args[i + 1] : null;
  };
  return {
    mcpDir: getFlag('--mcp-dir') ?? undefined,
    projectDir: getFlag('--project-dir') ?? undefined,
    client: getFlag('--client') ?? 'opencode',
    nodePath: getFlag('--node') ?? process.execPath,
    dryRun: args.includes('--dry-run'),
    help: args.includes('--help') || args.includes('-h'),
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      [
        'Usage: node scripts/configure-mcp.mjs [options]',
        '',
        'Options:',
        '  --mcp-dir <path>      Path to local poe2-trade-mcp checkout (default: ../poe2-trade-mcp)',
        '  --client <name>       Target client: opencode (default) | claude-code',
        '  --node <path>         Absolute path to Node.js binary (default: current process.execPath)',
        '  --project-dir <path>  Target Poe2BuildnMarket directory (default: repo root)',
        '  --dry-run             Validate paths and print resulting JSON without writing files',
      ].join('\n'),
    );
    process.exit(0);
  }
  try {
    const res = configureMcp(opts);
    if (res.dryRun) {
      console.log(JSON.stringify(res.config, null, 2));
    } else {
      console.log(`[configure-mcp] Wrote ${res.configPath}`);
      if (res.backupPath) console.log(`[configure-mcp] Backup saved to ${res.backupPath}`);
      console.log(`[configure-mcp] Node: ${res.nodePath}`);
      console.log(`[configure-mcp] MCP entry: ${res.entryPath}`);
    }
  } catch (err) {
    console.error('[configure-mcp] Error:', err.message);
    process.exit(1);
  }
}
