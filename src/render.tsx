import { renderToStaticMarkup } from 'react-dom/server';
import readme from '../data/README.md?raw';
import { agentFiles, breadcrumbs, structuredData } from './agents';
import { AddPage } from './AddPage';
import { BrandPage } from './BrandPage';
import { fillTemplate, itemPages, itemTemplate } from './items';
import { ItemFooter, ItemHeader, ItemMain } from './ItemPage';
import { NotFoundPage } from './NotFoundPage';
import { HomePage } from './Page';
import { parseReadme } from './parse';
import { sitemap, type Dates } from './sitemap';

const atlas = parseReadme(readme);
const items = itemPages(atlas);

/** `path` is the HTML file being built, such as /index.html. */
export function render(path: string, dates: Dates) {
  if (path.startsWith('/add/')) {
    return {
      head: '',
      body: renderToStaticMarkup(<AddPage />),
      description: 'How to add an AI tool to the AI Atlaas directory with a pull request on GitHub, step by step.',
    };
  }
  if (path.startsWith('/brand/')) {
    return {
      head: '',
      body: renderToStaticMarkup(<BrandPage />),
      description: 'Download the AI Atlaas and Pixel Foundry logos in every color, copy the brand colors, and open the brand book.',
    };
  }
  if (path === `/${itemTemplate}`) {
    // The rest is filled in for each tool, by itemHtml.
    return {
      head: '',
      body: `${renderToStaticMarkup(<ItemHeader />)}<!--item-->${renderToStaticMarkup(<ItemFooter />)}`,
      description: '%DESCRIPTION%',
    };
  }
  if (path === '/404.html') {
    return { head: '', body: renderToStaticMarkup(<NotFoundPage />), description: 'There is nothing at this address.' };
  }
  return {
    head: structuredData(atlas, dates.home),
    body: renderToStaticMarkup(<HomePage atlas={atlas} items={items} />),
    description: `${atlas.count} AI tools in ${atlas.sections.length} categories, free and paid. Search them all on one page.`,
  };
}

export const files = (dates: Dates) => ({ ...agentFiles(atlas), 'sitemap.xml': sitemap(dates, items.list.map((item) => item.path)) });

/** Every tool's page by file name, made from the built template. */
export const itemFiles = (template: string) =>
  Object.fromEntries(items.list.map((item) => [`${item.path}index.html`, itemHtml(template, item)]));

/** One tool's page for the dev server, or undefined if there is no such tool. */
export function itemAt(path: string, template: string) {
  const item = items.list.find((candidate) => path === `/${candidate.path}`);
  return item && itemHtml(template, item);
}

const itemHtml = (template: string, item: (typeof items.list)[number]) =>
  fillTemplate(template, item, breadcrumbs(item), renderToStaticMarkup(<ItemMain item={item} items={items} />));
