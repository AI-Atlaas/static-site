// Downloads the AI-Atlaas README into data/README.md. The build reads that copy.
// Stops without saving when the new version looks broken, so the live site keeps its last good list.
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { parseReadme } from '../src/parse.ts';
import { checkUpdate } from './check-update.ts';

const SOURCE = 'https://raw.githubusercontent.com/AI-Atlaas/AI-Atlaas/main/README.md';
const file = new URL('../data/README.md', import.meta.url);

const response = await fetch(SOURCE, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${SOURCE} answered ${response.status}`);
const next = await response.text();
const current = await readFile(file, 'utf8');
const changed = next !== current;

if (changed) {
  const atlas = checkUpdate(current, next, process.env.ALLOW_SHRINK === 'true');
  await writeFile(file, next);
  console.log(`README updated: ${atlas.count} tools.`);
} else console.log('README has not changed.');

for (const warning of parseReadme(next).warnings) {
  // Shown on the workflow run page. Line breaks would end the workflow command early.
  console.log(`${process.env.GITHUB_ACTIONS ? '::warning title=README::' : 'Warning: '}${warning.replace(/[\r\n%]/g, ' ')}`);
}
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
