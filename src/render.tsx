import { renderToStaticMarkup } from 'react-dom/server';
import readme from '../data/README.md?raw';
import { agentFiles, structuredData } from './agents';
import { AddPage } from './AddPage';
import { BrandPage } from './BrandPage';
import { HomePage } from './Page';
import { parseReadme } from './parse';
import { sitemap, type Dates } from './sitemap';

const atlas = parseReadme(readme);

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
      description: 'Download the AI Atlaas logo and symbol as SVG or PNG, for light and dark backgrounds, and open the brand book.',
    };
  }
  return {
    head: structuredData(atlas, dates.home),
    body: renderToStaticMarkup(<HomePage atlas={atlas} />),
    description: `${atlas.count} AI tools in ${atlas.sections.length} categories, free and paid. Search them all on one page.`,
  };
}

export const files = (dates: Dates) => ({ ...agentFiles(atlas), 'sitemap.xml': sitemap(dates) });
