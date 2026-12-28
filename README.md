# AI Atlaas site

The website for [AI-Atlaas](https://github.com/AI-Atlaas/AI-Atlaas), at [ai.atlaas.net](https://ai.atlaas.net). It turns the README there into one page with a card for every tool, using [Pixel Foundry](https://github.com/AI-Atlaas/pixel-foundry).

**To add or fix a tool, edit the [AI-Atlaas README](https://github.com/AI-Atlaas/AI-Atlaas/blob/main/README.md).** Don't edit `data/README.md` here, because it is a copy that gets overwritten.

## How it updates

The [Site workflow](.github/workflows/site.yml) checks the README about every 30 minutes. When it has changed, the workflow builds the page, publishes it to GitHub Pages and saves the new copy in `data/`. To update right away, run the workflow by hand from the Actions tab.

If the new README has no tools, or more than a fifth of them are gone, the workflow stops and the current site stays up. If the drop is intended, run it by hand with `allow_shrink` on. Entries it can't read are left out and listed as warnings on the run.

## Development

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:5290
npm run fetch      # get the latest README
npm run typecheck
npm test
npm run build      # writes dist/
```

- `src/parse.ts` reads the README.
- `src/Page.tsx` has the directory, header and footer. The pages are rendered to HTML when the site is built, so React isn't sent to visitors.
- `src/agents.ts` writes the versions for AI agents and other programs: [`llms.txt`](https://ai.atlaas.net/llms.txt), [`llms-full.txt`](https://ai.atlaas.net/llms-full.txt), [`tools.json`](https://ai.atlaas.net/tools.json) and the structured data in the page.
- `src/sitemap.ts` writes the sitemap. Each page's date is the last change to its own files, taken from the git history.
- `src/AddPage.tsx` is the "Add a tool" help page.
- `src/BrandPage.tsx` is the page with the logos. The files are in `public/brand/`. After changing one, also update `ai-atlaas-brand.zip` there.
- `src/client.ts` adds search, the theme switch, the current category and the copy button.

## License

[GPL-3.0](LICENSE), the same as AI-Atlaas. Pixel Foundry is MIT, and its bundled fonts are under the SIL Open Font License 1.1.
