import { parseReadme, type Atlas } from '../src/parse.ts';

/** Throws when the new README lost more than a fifth of the tools, which usually means it broke. */
export function checkUpdate(current: string, next: string, allowShrink = false): Atlas {
  const before = parseReadme(current).count;
  const atlas = parseReadme(next);
  if (!atlas.count) throw new Error('The new README has no tools in it.');
  if (!allowShrink && atlas.count < before * 0.8) {
    throw new Error(`The new README has ${atlas.count} tools, down from ${before}. If that is right, run the workflow by hand with "allow_shrink" on.`);
  }
  return atlas;
}
