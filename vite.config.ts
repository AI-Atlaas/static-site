import { createServer, defineConfig, type Plugin, type ViteDevServer } from 'vite';

// The page is plain HTML: React and Pixel Foundry run here, when the site is built, and are not sent
// to the browser. Only src/client.ts (search, theme, current category) is.
const ssr = { noExternal: ['@ai-atlaas/pixel-foundry', '@base-ui/react'] };

function renderPage(): Plugin {
  const render = async (server: ViteDevServer, path: string) => {
    const page = (await server.ssrLoadModule('/src/render.tsx')) as typeof import('./src/render.tsx');
    return page.render(path);
  };
  return {
    name: 'render-page',
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { server, path }) {
        let page;
        if (server) page = await render(server, path);
        else {
          const temporary = await createServer({ configFile: false, appType: 'custom', logLevel: 'warn', ssr, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
          try { page = await render(temporary, path); } finally { await temporary.close(); }
        }
        return html.replaceAll('%DESCRIPTION%', () => page.description).replace('<!--page-->', () => page.body);
      },
    },
  };
}

export default defineConfig({
  // Relative URLs, so the site works at its own domain and under github.io/static-site.
  base: './',
  plugins: [renderPage()],
  ssr,
  build: { rolldownOptions: { input: ['index.html', 'add/index.html'] } },
  server: { port: 5290, strictPort: true },
  preview: { port: 5291, strictPort: true },
});
