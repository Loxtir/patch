# Patch's website

One page with the commands that install Patch and the two installers they run
([install.sh](src/install/install.sh), [install.ps1](src/install/install.ps1)). Release archives and manifests are
hosted by [release.smr.gg](https://release.smr.gg) at `https://patch.smr.gg/release/desktop/<channel>.json`.

When deployed, [website.yml](../.github/workflows/website.yml) looks up the branch's channel manifest (falling back
to `stable` if a non-`main` branch has no preview release yet) and passes `RELEASE_CHANNEL` and `RELEASE_VERSION` to
SST. Without a version the page says "Coming soon". Preview installers keep `https://patch.smr.gg` as their release
host (since only `patch.smr.gg/release/*` routes to `release.smr.gg`) and bake in the branch's channel.

```sh
npm ci
npm run dev    # http://localhost:4321
npm run build  # into dist/
```

[website.yml](../.github/workflows/website.yml) deploys it with SST on Cloudflare Workers. `main` goes to
[patch.smr.gg](https://patch.smr.gg) (`stable` channel), `preview` stays up at
[preview-patch.smr.gg](https://preview-patch.smr.gg) (`beta` channel), and every other branch gets
`<alias>-patch.smr.gg` until its PR is merged or the branch is deleted. [branch.mjs](scripts/branch.mjs) works out the
alias, stage and channel. Preview pages ask search engines not to index them.

Previews and `npm run dev` also have a "Stitch density" slider in the corner, for trying out how the letters are sewn.
`?density=75` opens the page with a setting; 50 is what the real site shows.

The workflow needs `CLOUDFLARE_DEFAULT_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as repository secrets.
