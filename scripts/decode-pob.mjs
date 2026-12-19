import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  decodePobCode,
  resolvePobbInUrl,
  parsePobXml,
  formatDecodedBuildMd,
} from './lib/pob-decoder.mjs';

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const getFlag = (name) => {
    const i = args.indexOf(name);
    return i !== -1 ? args[i + 1] : null;
  };

  const format = getFlag('--format') ?? 'json';
  const codeFlag = getFlag('--code');
  const urlFlag = getFlag('--url');
  const fileFlag = getFlag('--file');

  let input = '';
  if (urlFlag) {
    input = await resolvePobbInUrl(urlFlag);
  } else if (codeFlag) {
    input = codeFlag;
  } else if (fileFlag) {
    input = fs.readFileSync(fileFlag, 'utf8');
  } else {
    input = await readStdin();
  }

  const trimmed = input.trim();
  const xml = trimmed.startsWith('<') ? trimmed : decodePobCode(trimmed);

  const treePath = path.resolve(import.meta.dirname, '..', 'data', 'generated', 'tree-nodes.json');
  const treeNodes = fs.existsSync(treePath) ? JSON.parse(fs.readFileSync(treePath, 'utf8')) : {};

  const decoded = parsePobXml(xml, treeNodes);
  if (format === 'md') {
    console.log(formatDecodedBuildMd(decoded));
  } else {
    console.log(JSON.stringify(decoded, null, 2));
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch((err) => {
    console.error('[decode-pob] Error:', err.message);
    process.exit(1);
  });
}
