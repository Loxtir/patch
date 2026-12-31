# Contributing to Patch

Thanks for your interest in Patch!

## Prefer issues over pull requests

As a general preference, we encourage opening an **issue** rather than a pull request — whether you've found a bug, noticed a UI rough edge, or have a feature idea. Opening an issue first lets us talk through direction and avoids duplicate or out-of-scope work.

## Pull requests

If you do open a pull request:

- **Target the `preview` branch, not `main`.** Branch off `preview` and open your PR against `preview`. `main` is production and is updated by merging `preview`.
- Keep changes focused and include tests for behavior changes.

## Local development

Patch is written in [Blood](https://blood-lang.org/llms.txt). Before opening a PR, check that everything compiles and passes tests:

```sh
blood check --all-errors
blood test
```

Commit messages are checked by `.githooks/commit-msg` (run `scripts/install-hooks.sh` to enable it locally).
