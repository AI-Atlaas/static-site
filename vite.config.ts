import { readFile } from 'node:fs/promises';
import { createServer, defineConfig, type Plugin, type ViteDevServer } from 'vite';
import { lastChanged } from './scripts/last-changed.ts';
import { itemFolder, itemTemplate } from './src/items.ts';
import { pageFiles } from './src/sitemap.ts';

// The page is plain HTML: React and Pixel Foundry run here, when the site is built, and are not sent
// to the browser. Only src/client.ts (search, theme, current category) is.
const ssr = { noExternal: ['@ai-atlaas/pixel-foundry', '@base-ui/react'] };

type Renderer = typeof import('./src/render.tsx');
const load = (server: ViteDevServer) => server.ssrLoadModule('/src/render.tsx') as Promise<Renderer>;

/** Runs `use` with the page renderer, loaded by a Vite server that lasts only for the call. */
async function withRenderer<T>(use: (renderer: Renderer) => T): Promise<T> {
  const server = await createServer({ configFile: false, appType: 'custom', logLevel: 'warn', ssr, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
  try { return use(await load(server)); } finally { await server.close(); }
}

function renderPage(): Plugin {
  const dates = { home: lastChanged(pageFiles.home), add: lastChanged(pageFiles.add), brand: lastChanged(pageFiles.brand) };
  return {
    name: 'render-page',
    // The dev server makes a tool's page when it is opened.
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const { pathname } = new URL(req.url ?? '/', 'http://localhost');
        if (!pathname.startsWith(`/${itemFolder}/`) || !pathname.endsWith('/')) return next();
        try {
          const template = await server.transformIndexHtml(`/${itemTemplate}`, await readFile(itemTemplate, 'utf8'));
          const html = (await load(server)).itemAt(pathname, template);
          if (!html) return next();
          res.setHeader('content-type', 'text/html');
          res.end(html);
        } catch (error) { next(error); }
      });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { server, path }) {
        const page = server ? (await load(server)).render(path, dates) : await withRenderer((renderer) => renderer.render(path, dates));
        return html
          .replaceAll('%DESCRIPTION%', () => page.description)
          .replace('<!--head-->', () => page.head)
          .replace('<!--page-->', () => page.body);
      },
    },
    // The tools' pages, llms.txt, llms-full.txt, tools.json and sitemap.xml. Runs after Vite has built the
    // HTML files, because the tools' pages are copies of one of them.
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const html = (name: string) => {
          const file = bundle[name];
          if (file?.type !== 'asset') throw new Error(`${name} was not built.`);
          return file;
        };
        const template = String(html(itemTemplate).source);
        delete bundle[itemTemplate];
        // Shown at any address, so relative links to the styles and scripts would break.
        const notFound = html('404.html');
        notFound.source = String(notFound.source).replaceAll('="./', '="/');

        const files = await withRenderer((renderer) => ({ ...renderer.files(dates), ...renderer.itemFiles(template) }));
        for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source });
      },
    },
  };
}

export default defineConfig({
  // Relative URLs, so the site works at its own domain and under github.io/static-site.
  base: './',
  plugins: [renderPage()],
  ssr,
  build: { rolldownOptions: { input: ['index.html', 'add/index.html', 'brand/index.html', '404.html', itemTemplate] } },
  server: { port: 5290, strictPort: true },
  preview: { port: 5291, strictPort: true },
});
