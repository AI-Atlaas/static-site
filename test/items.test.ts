import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { breadcrumbs } from '../src/agents.ts';
import { fillTemplate, itemPages, summary } from '../src/items.ts';
import { parseReadme } from '../src/parse.ts';

const pages = (list: string) => itemPages(parseReadme(`## List of Tools\n${list}`));
const slugs = (list: string) => pages(list).list.map((item) => item.slug);

test('gives every saved tool a page with its own address', async () => {
  const saved = parseReadme(await readFile(new URL('../data/README.md', import.meta.url), 'utf8'));
  const { list, of } = itemPages(saved);
  assert.equal(new Set(list.map((item) => item.slug)).size, list.length);
  assert.ok(list.every((item) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug)));
  for (const section of saved.sections) for (const tool of [...section.tools, ...section.groups.flatMap((g) => g.tools)]) assert.ok(list.includes(of(tool)));
});

test('shares a page between entries for the same tool', () => {
  const { list } = pages('### A\n- [Run Way](https://r.example/)\n### B\n#### C\n- [run way](https://r.example)\n  It runs.');
  assert.equal(list.length, 1);
  assert.deepEqual(list[0].places.map((place) => (place.group ?? place.section).title), ['A', 'C']);
  assert.equal(summary(list[0]), 'It runs.');
});

test('keeps different tools with the same name apart', () => {
  assert.deepEqual(slugs('### A\n- [Vila](https://g.example/a)\n- [VILA](https://g.example/b)\n- [Vila](https://g.example/c)'), ['vila', 'vila-g-example', 'vila-g-example-2']);
});

test('makes an address from any name', () => {
  assert.deepEqual(slugs('### A\n- [Café & Co.](https://c.example)\n- [../_template](https://t.example)\n- [通义](https://q.example)'), ['cafe-and-co', 'template', 'q-example']);
});

test('keeps addresses short enough to be folder names', () => {
  const name = 'very long name '.repeat(30);
  const [first, second] = slugs(`### A\n- [${name}](https://a.example)\n- [${name}](https://b.example)`);
  assert.ok(first.length <= 80 && !first.endsWith('-'));
  assert.equal(second, `${first}-b-example`);
});

test('suggests other tools from the same list', () => {
  const { list } = pages(`### A\n${Array.from({ length: 9 }, (_, n) => `- [T${n}](https://t${n}.example)`).join('\n')}\n### B\n- [Alone](https://b.example)`);
  assert.deepEqual(list[7].related.map((tool) => tool.name), ['T8', 'T0', 'T1', 'T2', 'T3', 'T4']);
  assert.deepEqual(list[9].related, []);
});

test('keeps README text from adding HTML or filling placeholders', () => {
  const [item] = pages('### A\n- [A "<b>" %PATH%](https://a.example)\n  </title><!--item-->').list;
  assert.equal(fillTemplate('<title>%NAME%</title><meta content="%DESCRIPTION%"><!--item-head--><!--item-->', item, 'HEAD', 'BODY'),
    '<title>A &#34;&#60;b&#62;&#34; %PATH%</title><meta content="&#60;/title&#62;">HEADBODY');
});

test('gives search engines a trail for each category', () => {
  const [item] = pages('### A\n- [</script>](https://a.example)\n### B\n#### C\n- [</script>](https://a.example)').list;
  const html = breadcrumbs(item);
  assert.equal(html.match(/<\/script>/g)?.length, 1);
  const trails = JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ''))['@graph'];
  assert.deepEqual(trails.map((trail: { itemListElement: { name: string }[] }) => trail.itemListElement.map((step) => step.name)),
    [['AI Atlaas', 'A', '</script>'], ['AI Atlaas', 'B', 'C', '</script>']]);
  assert.deepEqual(trails[1].itemListElement[2], { '@type': 'ListItem', position: 3, name: 'C', item: 'https://ai.atlaas.net/#b-c' });
  assert.equal(trails[1].itemListElement[3].item, 'https://ai.atlaas.net/i/script/');
});

test('cuts long descriptions between words', () => {
  const text = summary(pages(`### A\n- [A](https://a.example)\n  ${'word '.repeat(60)}`).list[0]);
  assert.ok(text.length <= 160 && text.endsWith('word…'));
  const emoji = summary(pages(`### A\n- [A](https://a.example)\n  ${'x'.repeat(158)}😀 and more`).list[0]);
  assert.equal(emoji, `${'x'.repeat(158)}…`);
});
