// Gives every tool in the README its own page address. A tool that is listed more than once with the
// same link shares one page, and different tools with the same name get different addresses.
import type { Atlas, Group, Section, Tool } from './parse.ts';

/** The folder the pages are in: a tool's page is at /i/its-name/. Changing it breaks links people have shared. */
export const itemFolder = 'i';
/** Every page is made from this one. Addresses never contain an underscore, so no tool can take its place. */
export const itemTemplate = `${itemFolder}/_template/index.html`;

export type Place = { section: Section; group?: Group };
export type Item = { slug: string; path: string; tool: Tool; places: Place[]; related: Tool[] };
export type Items = { list: Item[]; of: (tool: Tool) => Item };

const RELATED = 6;

export function itemPages(atlas: Atlas): Items {
  const bySlug = new Map<string, Item>();
  const byTool = new Map<Tool, Item>();

  for (const section of atlas.sections) {
    for (const group of [undefined, ...section.groups]) {
      for (const tool of (group ?? section).tools) {
        const name = slugify(tool.name) || slugify(tool.host) || 'tool';
        const withHost = `${name}-${slugify(tool.host) || 'site'}`;
        const taken = (slug: string) => bySlug.has(slug) && !sameLink(bySlug.get(slug)!.tool, tool);
        let slug = taken(name) ? withHost : name;
        for (let n = 2; taken(slug); n++) slug = `${withHost}-${n}`;

        let item = bySlug.get(slug);
        if (!item) {
          item = { slug, path: `${itemFolder}/${slug}/`, tool, places: [], related: [] };
          bySlug.set(slug, item);
        } else if (!item.tool.description.length) item.tool = tool;
        if (!item.places.some((place) => place.section === section && place.group === group)) item.places.push({ section, group });
        byTool.set(tool, item);
      }
    }
  }

  const of = (tool: Tool) => byTool.get(tool)!;
  for (const item of bySlug.values()) {
    // The next tools in the same list, starting again at the top, so the links are spread evenly.
    const { section, group } = item.places[0];
    const { tools } = group ?? section;
    const start = tools.findIndex((tool) => of(tool) === item);
    const seen = new Set([item]);
    for (const tool of [...tools.slice(start + 1), ...tools.slice(0, start)]) {
      if (item.related.length === RELATED) break;
      if (seen.has(of(tool))) continue;
      seen.add(of(tool));
      item.related.push(tool);
    }
  }
  return { list: [...bySlug.values()], of };
}

// Cut to 80 characters, because a folder name that is too long stops the build.
const slugify = (name: string) =>
  name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-/, '').slice(0, 80).replace(/-$/, '');

const sameLink = (a: Tool, b: Tool) => a.href.replace(/\/$/, '') === b.href.replace(/\/$/, '');

/** The start of the description for search results and link previews, cut between words. */
export function summary({ tool, places }: Item): string {
  const text = tool.description.map((part) => part.text).join('').replace(/\s+/g, ' ').trim();
  if (!text) return `${tool.name} in the AI Atlaas directory, listed under ${places[0].section.title}.`;
  // The first replace drops half an emoji, if the cut falls inside one.
  return text.length <= 160 ? text : `${text.slice(0, 159).replace(/[\uD800-\uDBFF]$/, '').replace(/\s+\S*$/, '')}…`;
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Puts one tool into the template. `head` and `body` are HTML, and the rest is text from the README. */
export function fillTemplate(template: string, item: Item, head: string, body: string): string {
  const values: Record<string, string> = {
    '%NAME%': escapeHtml(item.tool.name),
    '%DESCRIPTION%': escapeHtml(summary(item)),
    '%PATH%': item.path,
    '<!--item-head-->': head,
    '<!--item-->': body,
  };
  // All at once, so a README entry that contains one of these is left as it is.
  return template.replace(/%(?:NAME|DESCRIPTION|PATH)%|<!--item(?:-head)?-->/g, (key) => values[key]);
}
