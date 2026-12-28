import { renderToStaticMarkup } from 'react-dom/server';
import readme from '../data/README.md?raw';
import { AddPage, HomePage } from './Page';
import { parseReadme } from './parse';

/** `path` is the HTML file being built, such as /index.html. */
export function render(path: string) {
  if (path.startsWith('/add/')) {
    return {
      body: renderToStaticMarkup(<AddPage />),
      description: 'How to add an AI tool to the AI Atlaas directory with a pull request on GitHub, step by step.',
    };
  }
  const atlas = parseReadme(readme);
  return {
    body: renderToStaticMarkup(<HomePage atlas={atlas} />),
    description: `${atlas.count} AI tools in ${atlas.sections.length} categories, free and paid. Search them all on one page.`,
  };
}
