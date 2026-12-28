// Turns the AI-Atlaas README into sections of tools. Contributors write that file, so nothing in it
// is trusted: only http(s) links are kept and no HTML is passed through.

export type Inline =
  | { type: 'text' | 'strong' | 'code'; text: string }
  | { type: 'link'; text: string; href: string };
export type Tool = { name: string; href: string; host: string; description: Inline[] };
export type Group = { id: string; title: string; tools: Tool[] };
/** `tools` are listed directly under the section heading, `groups` under its subheadings. */
export type Section = { id: string; emoji: string; title: string; tools: Tool[]; groups: Group[] };
export type Atlas = { sections: Section[]; count: number; warnings: string[] };

const LIST_START = /^##\s+List of Tools\s*$/i;
// Link text, then a URL that may contain one level of parentheses, then an optional title.
const LINK = String.raw`\[((?:\\.|[^\]\\])+)\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+"[^"]*")?\s*\)`;
const ITEM = new RegExp(String.raw`^\s*[-*+]\s+(?:\*\*|__)?${LINK}(?:\*\*|__)?\s*(.*)$`);
const INLINE = new RegExp(String.raw`\\([!-/:-@[-\`{-~])|(!?)${LINK}|\*\*(.+?)\*\*|\`([^\`]+)\``, 'g');

export function parseReadme(markdown: string): Atlas {
  const lines = markdown.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, '')).split('\n');
  const start = lines.findIndex((line) => LIST_START.test(line));
  if (start === -1) throw new Error('The README has no "## List of Tools" heading.');

  const sections: Section[] = [];
  const warnings: string[] = [];
  // The page uses these two ids itself.
  const ids = new Set(['main', 'search']);
  let section: Section | undefined;
  let group: Group | undefined;
  let open: { tool: Tool; text: string[] } | undefined;

  const finish = () => {
    if (open) open.tool.description = parseInline(open.text.join(' ').replace(/^[-–—:]\s+/, ''));
    open = undefined;
  };

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    const warn = (message: string) => warnings.push(`Line ${i + 1}: ${message}`);
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      finish();
      const level = heading[1].length;
      if (level <= 2) break;
      const { emoji, title } = splitEmoji(plain(heading[2]));
      if (level === 3) {
        section = { id: uniqueId(title, ids), emoji, title, tools: [], groups: [] };
        sections.push(section);
        group = undefined;
      } else if (section) {
        group = { id: uniqueId(`${section.title} ${title}`, ids), title, tools: [] };
        section.groups.push(group);
      } else warn('subheading before the first section, skipped.');
      continue;
    }
    if (!line.trim() || /^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) continue;

    const item = ITEM.exec(line);
    if (item) {
      finish();
      const name = plain(item[1]);
      const url = webUrl(item[2]);
      if (!section) warn(`"${name}" is not under a section, skipped.`);
      else if (!url) warn(`"${name}" does not have an http(s) link, skipped.`);
      else {
        const tool: Tool = { name, href: url.href, host: url.hostname.replace(/^www\./, ''), description: [] };
        (group ?? section).tools.push(tool);
        open = { tool, text: item[3] ? [item[3]] : [] };
      }
      continue;
    }
    if (open) open.text.push(line.trim());
    else warn(`not part of any tool, skipped: ${line.trim().slice(0, 80)}`);
  }
  finish();

  const filled = sections
    .map((s) => ({ ...s, groups: s.groups.filter((g) => g.tools.length) }))
    .filter((s) => s.tools.length || s.groups.length);
  return { sections: filled, count: filled.reduce((sum, s) => sum + sectionCount(s), 0), warnings };
}

export const sectionCount = (section: Section) =>
  section.tools.length + section.groups.reduce((sum, group) => sum + group.tools.length, 0);

export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  const text = (value: string) => {
    if (!value) return;
    const last = out.at(-1);
    if (last?.type === 'text') last.text += value;
    else out.push({ type: 'text', text: value });
  };
  let end = 0;
  for (const match of source.matchAll(INLINE)) {
    const [all, escaped, image, label, target, strong, code] = match;
    text(source.slice(end, match.index));
    end = match.index + all.length;
    if (escaped) text(escaped);
    else if (strong) out.push({ type: 'strong', text: plain(strong) });
    else if (code) out.push({ type: 'code', text: code });
    else {
      const url = image ? undefined : webUrl(target);
      if (url) out.push({ type: 'link', text: plain(label), href: url.href });
      else text(plain(label));
    }
  }
  text(source.slice(end));
  return out;
}

const plain = (source: string): string =>
  source.replace(/\\([!-/:-@[-`{-~])/g, '$1').replace(/\*\*|`/g, '').trim();

function webUrl(value: string): URL | undefined {
  const url = URL.canParse(value) ? new URL(value) : undefined;
  return url && /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : undefined;
}

function splitEmoji(heading: string) {
  const match = /^([^\p{L}\p{N}\s]+)\s+(.+)$/u.exec(heading);
  return match ? { emoji: match[1], title: match[2] } : { emoji: '', title: heading };
}

function uniqueId(title: string, used: Set<string>): string {
  const base = title.toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
}
