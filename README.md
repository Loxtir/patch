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
