import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseClipboardItem } from './lib/item-parser.mjs';

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const args = process.argv.slice(2);
  let raw = '';
  const fileIdx = args.indexOf('--file');
  if (fileIdx !== -1 && args[fileIdx + 1]) {
    raw = fs.readFileSync(args[fileIdx + 1], 'utf8');
  } else {
    raw = await readStdin();
  }
  const parsed = parseClipboardItem(raw);
  console.log(JSON.stringify(parsed, null, 2));
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch((err) => {
    console.error('[parse-item] Error:', err.message);
    process.exit(1);
  });
}
