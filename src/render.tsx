import { renderToStaticMarkup } from 'react-dom/server';
import readme from '../data/README.md?raw';
import { agentFiles, structuredData } from './agents';
import { AddPage, HomePage } from './Page';
import { parseReadme } from './parse';

const atlas = parseReadme(readme);

/** `path` is the HTML file being built, such as /index.html. */
export function render(path: string) {
  if (path.startsWith('/add/')) {
    return {
      head: '',
      body: renderToStaticMarkup(<AddPage />),
      description: 'How to add an AI tool to the AI Atlaas directory with a pull request on GitHub, step by step.',
    };
  }
  return {
    head: structuredData(atlas),
    body: renderToStaticMarkup(<HomePage atlas={atlas} />),
    description: `${atlas.count} AI tools in ${atlas.sections.length} categories, free and paid. Search them all on one page.`,
  };
}

export const files = () => agentFiles(atlas);
