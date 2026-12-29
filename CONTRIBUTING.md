# Contributing

Thanks for helping out!

## Adding or fixing a tool

The tools come from the AI-Atlaas README, so [edit it there](https://github.com/AI-Atlaas/AI-Atlaas/blob/main/README.md). The site updates after your change is merged. Please don't edit `data/README.md` here, because it gets overwritten.

## Changing the site

For a small fix, go ahead and open a pull request. For something bigger, [open an issue](https://github.com/AI-Atlaas/static-site/issues) first so we can agree on the idea before you spend time on it.

1. Fork the repo and create a branch.
2. Make your change. The [README](README.md#development) explains how to run the site and what each file does.
3. Run the checks:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

4. Open a pull request that says what changed and why. Add a screenshot if it changes how the site looks.

Keep each pull request to one change. Before it can be merged, the `build` check has to pass and review comments have to be resolved. Pull requests are squashed into one commit, with the pull request title as the commit title.
