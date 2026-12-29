<img src="assets/icon.svg" width="64" height="64" alt="">

# patch

Created in [T3 Code](https://t3.codes).

## Commit hook

The `.githooks/commit-msg` hook rejects commit messages that credit Claude or Anthropic.
Enable it in an existing clone with:

```sh
scripts/install-hooks.sh
```

CI checks every commit message with the same hook.

## Website

[website/](website/) is deployed by [website.yml](.github/workflows/website.yml) with SST on Cloudflare Workers:

| Branch | Address |
| --- | --- |
| `main` | [patch.smr.gg](https://patch.smr.gg) |
| any other | `<alias>-patch.smr.gg`, removed when its PR is merged or the branch is deleted |

`website/scripts/branch.mjs` maps a branch to its alias and SST stage. The workflow reads
`CLOUDFLARE_DEFAULT_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` from GitHub repository secrets.
