import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { agentFiles, structuredData } from '../src/agents.ts';
import { parseReadme } from '../src/parse.ts';

const saved = parseReadme(await readFile(new URL('../data/README.md', import.meta.url), 'utf8'));

test('lists every tool in the JSON and Markdown files', () => {
  const files = agentFiles(saved);
  const data = JSON.parse(files['tools.json']);
  assert.equal(data.count, saved.count);
  assert.equal(data.tools.length, saved.count);
  assert.equal(files['llms-full.txt'].match(/^- \[/gm)?.length, saved.count);
  assert.ok(saved.sections.every((s) => files['llms.txt'].includes(`#${encodeURIComponent(s.id)})`)));
});

test('keeps README text from adding its own Markdown or HTML', () => {
  const atlas = parseReadme('## List of Tools\n### A</script>\n- [One](https://one.example/a_(b))\n  See [docs](https://d.example) <b>now</b>.\n#### B\n- [Two](https://two.example)');
  const files = agentFiles(atlas);
  assert.match(files['llms-full.txt'], /^- \[One\]\(https:\/\/one\.example\/a_%28b%29\): See docs \\<b\\>now\\<\/b\\>\.$/m);
  assert.deepEqual(JSON.parse(files['tools.json']).tools[1], { name: 'Two', url: 'https://two.example/', description: '', category: 'A</script>', subcategory: 'B' });
  const html = structuredData(atlas);
  assert.equal(html.match(/<\/script>/g)?.length, 1);
  assert.equal(JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ''))['@graph'].length, 2);
});
