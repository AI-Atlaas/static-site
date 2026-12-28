import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { checkUpdate } from '../scripts/check-update.ts';
import { entryTemplate } from '../src/entry.ts';
import { parseInline, parseReadme } from '../src/parse.ts';

const list = (body: string) => parseReadme(`# Atlas\n\n- [Not a tool](#toc)\n\n## List of Tools\n\n${body}\n\n## Contribution\n\n- [Nor this](https://no.example)\n`);
const many = (n: number) => `## List of Tools\n### A\n${Array.from({ length: n }, (_, i) => `- [T${i}](https://t${i}.example)`).join('\n')}`;

test('reads sections, subsections and tools', () => {
  const { sections, count, warnings } = list('### 🪄 Design & Creativity\n\n- [One](https://www.one.example/)  \n   First\n   line.\n\n#### UI & UX\n\n- [Two](https://two.example)\n   Second.\n\n---\n\n### 🧑‍🏫 Learning\n- [Three](https://three.example)');
  assert.equal(count, 3);
  assert.deepEqual(warnings, []);
  assert.deepEqual(sections.map((s) => [s.emoji, s.title, s.id]), [['🪄', 'Design & Creativity', 'design-and-creativity'], ['🧑‍🏫', 'Learning', 'learning']]);
  assert.deepEqual(sections[0].tools[0], { name: 'One', href: 'https://www.one.example/', host: 'one.example', description: [{ type: 'text', text: 'First line.' }] });
  assert.equal(sections[0].groups[0].tools[0].name, 'Two');
  assert.deepEqual(sections[1].tools[0].description, []);
});

test('accepts common variations in how a tool is written', () => {
  const { sections } = list('### A\n* **[Bold](https://a.example)** - Same line.\n- [Paren](https://a.example/x_(y))\n- [Titled](https://a.example "Title"): Colon.');
  assert.deepEqual(sections[0].tools.map((t) => [t.name, t.href, t.description[0]?.text]), [
    ['Bold', 'https://a.example/', 'Same line.'],
    ['Paren', 'https://a.example/x_(y)', undefined],
    ['Titled', 'https://a.example/', 'Colon.'],
  ]);
});

test('reads the entry shown on the help page', () => {
  const { sections, warnings } = list(`### A\n\n${entryTemplate}`);
  assert.deepEqual(warnings, []);
  assert.equal(sections[0].tools[0].name, 'Tool name');
  assert.deepEqual(sections[0].tools[0].description, [{ type: 'text', text: 'One or two sentences about what it does.' }]);
});

test('drops links that are not http or https', () => {
  const { count, warnings } = list('### A\n- [Bad](javascript:alert(1))\n- [Data](data:text/html,x)\n- [Good](https://a.example)');
  assert.equal(count, 1);
  assert.equal(warnings.length, 2);
  assert.deepEqual(parseInline('See [this](javascript:alert(1)) now'), [{ type: 'text', text: 'See this now' }]);
});

test('reads inline links, code, bold and escapes', () => {
  assert.deepEqual(parseInline('PRO \\$39 with **bold**, `a*b` and [docs](https://d.example). <b>x</b>'), [
    { type: 'text', text: 'PRO $39 with ' },
    { type: 'strong', text: 'bold' },
    { type: 'text', text: ', ' },
    { type: 'code', text: 'a*b' },
    { type: 'text', text: ' and ' },
    { type: 'link', text: 'docs', href: 'https://d.example/' },
    { type: 'text', text: '. <b>x</b>' },
  ]);
});

test('gives repeated headings different ids', () => {
  const { sections } = list('### A\n- [x](https://x.example)\n### A\n- [y](https://y.example)');
  assert.deepEqual(sections.map((s) => s.id), ['a', 'a-2']);
});

test('refuses a README that looks broken', () => {
  assert.throws(() => parseReadme('# Nothing here'), /List of Tools/);
  assert.throws(() => checkUpdate(many(10), '## List of Tools\n'), /no tools/);
  assert.throws(() => checkUpdate(many(10), many(7)), /down from 10/);
  assert.equal(checkUpdate(many(10), many(8)).count, 8);
  assert.equal(checkUpdate(many(10), many(7), true).count, 7);
});

test('keeps every tool in the saved README', async () => {
  const readme = await readFile(new URL('../data/README.md', import.meta.url), 'utf8');
  const body = readme.slice(readme.indexOf('## List of Tools'), readme.indexOf('## Contribution'));
  const { count, warnings } = parseReadme(readme);
  assert.equal(count + warnings.length, body.match(/^\s*[-*+]\s+(\*\*)?\[/gm)?.length);
});
