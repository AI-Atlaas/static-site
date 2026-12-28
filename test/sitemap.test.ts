import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { lastChanged } from '../scripts/last-changed.ts';
import { pageFiles, sitemap } from '../src/sitemap.ts';

test('writes a date only when it is known', () => {
  const xml = sitemap({ home: '2026-01-02' });
  assert.match(xml, /<loc>https:\/\/ai\.atlaas\.net\/<\/loc><lastmod>2026-01-02<\/lastmod>/);
  assert.match(xml, /<loc>https:\/\/ai\.atlaas\.net\/add\/<\/loc><\/url>/);
});

test('dates a page by its own files', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'last-changed-'));
  const commit = (file: string, date: string) => {
    const env = { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date };
    execFileSync('git', ['add', file], { cwd });
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', file], { cwd, env });
  };
  try {
    assert.equal(lastChanged(['a'], cwd), undefined);
    execFileSync('git', ['init', '-q'], { cwd });
    await writeFile(join(cwd, 'a'), '1');
    commit('a', '2025-03-01T23:30:00-05:00');
    await writeFile(join(cwd, 'b'), '1');
    commit('b', '2025-06-01T12:00:00Z');
    assert.equal(lastChanged(['a'], cwd), '2025-03-02');
    assert.equal(lastChanged(['a', 'b'], cwd), '2025-06-01');
    await writeFile(join(cwd, 'a'), '2');
    assert.equal(lastChanged(['a'], cwd), new Date().toISOString().slice(0, 10));
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test('watches files that exist', async () => {
  for (const file of Object.values(pageFiles).flat()) await access(new URL(`../${file}`, import.meta.url));
});
