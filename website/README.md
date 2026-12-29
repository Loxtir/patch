# Patch's website

One page with the commands that install Patch, the two installers they run
([install.sh](src/install/install.sh), [install.ps1](src/install/install.ps1)), and under `/releases/` the builds
they install. Those come from the branch's GitHub release when the site is deployed; without one the page says
"Coming soon". On a preview the installers install from the preview.

```sh
npm ci
npm run dev    # http://localhost:4321
npm run build  # into dist/
```

[website.yml](../.github/workflows/website.yml) deploys it with SST on Cloudflare Workers. `main` goes to
[patch.smr.gg](https://patch.smr.gg); every other branch gets `<alias>-patch.smr.gg` until its PR is merged or the
branch is deleted. [branch.mjs](scripts/branch.mjs) works out the alias and stage. Preview pages ask search engines
not to index them.

The workflow needs `CLOUDFLARE_DEFAULT_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as repository secrets.
