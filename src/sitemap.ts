import { site } from './agents.ts';

export type Dates = { home?: string; add?: string; brand?: string };

/** The files whose changes count as an update of each page. Styles and shared code don't. */
export const pageFiles = {
  home: ['data/README.md', 'src/Page.tsx', 'index.html'],
  add: ['src/AddPage.tsx', 'src/entry.ts', 'add/index.html'],
  brand: ['src/BrandPage.tsx', 'brand/index.html', 'public/brand'],
};

/** `items` are the paths of the tools' pages. They have no date, because the README doesn't say when each tool changed. */
export function sitemap(dates: Dates, items: string[] = []): string {
  const url = (path: string, date?: string) => `  <url><loc>${site}${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>\n`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${url('', dates.home)}${url('add/', dates.add)}${url('brand/', dates.brand)}${items.map((path) => url(path)).join('')}</urlset>\n`;
}
