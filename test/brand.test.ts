import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../public/brand/', import.meta.url));

for (const brand of ['ai-atlaas', 'pixel-foundry']) {
  test(`${brand}-brand.zip has the same logos as the folder`, () => {
    const zip = `${folder}${brand}-brand.zip`;
    const logos = readdirSync(folder).filter((file) => file.startsWith(`${brand}-`) && !file.endsWith('.zip')).sort();
    assert.deepEqual(execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' }).trim().split('\n').sort(), logos);
    for (const file of logos) assert.ok(execFileSync('unzip', ['-p', zip, file]).equals(readFileSync(folder + file)), file);
  });
}
