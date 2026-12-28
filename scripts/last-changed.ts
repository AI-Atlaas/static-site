import { execFileSync } from 'node:child_process';

/**
 * The day (UTC) any of these files last changed, as YYYY-MM-DD: today if a change isn't committed yet,
 * otherwise the date of the last commit. Undefined without the full git history, because no date is
 * better than a wrong one.
 */
export function lastChanged(files: string[], cwd = process.cwd()): string | undefined {
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, TZ: 'UTC' }, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return undefined;
    if (git('status', '--porcelain', '--', ...files)) return new Date().toISOString().slice(0, 10);
    return git('log', '-1', '--date=format-local:%Y-%m-%d', '--format=%cd', '--', ...files) || undefined;
  } catch {
    return undefined;
  }
}
