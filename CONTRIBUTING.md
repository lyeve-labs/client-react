# Contributing to `@lyeve-labs/client-react`

## Quick start

```bash
git clone https://github.com/lyeve-labs/client-react.git
cd client-react
pnpm install
pnpm test         # verify everything works
```

You'll need:

- **Node 26.12.1**, the version `mise.toml` pins and CI runs
- **pnpm 11.25.0** (the `packageManager` field pins it)

pnpm is the only package manager for working on this repository. The published
package still supports Node 24 or newer, installed with any package manager.

## Repository layout

```
src/
  index.tsx          # CmsProvider, useQuery, useMutation
tests/
  index.test.ts      # vitest test suite
```

## Coding conventions

- TypeScript everywhere. No plain `.js` files.
- One export entry point, `src/index.tsx`. Don't deep-import internals.
- React hooks follow the standard rules of hooks. Test with `@testing-library/react`.
- Tests live in `tests/`, named `*.test.ts`. Vitest runs no other name.
- Run `pnpm format` before committing. CI checks formatting.

## Verifying changes

Before pushing:

```bash
pnpm check          # type-check
pnpm test           # vitest
pnpm format:check   # prettier
pnpm build          # ensure tsup + publint pass
```

CI runs the same set on every PR.

## Branches

Two permanent branches, both merge-only:

- **`dev`** is integration and always deployable to staging. Every change starts
  here: branch off `dev`, open a PR back into `dev`.
- **`main`** is production and carries the release tags.

Branch names are `<type>/<slug>`, where type is one of `feat` `fix` `hotfix`
`chore` `docs` `refactor` `perf` `test` `ci`. Rebase onto `dev` rather than
merging `dev` into your branch. Only a hotfix branches off `main`, and it must
be merged back into `dev` afterwards.

One logical change per branch.

## Commits

We use Conventional Commits:

- `feat: add X hook`
- `fix: handle null response in Y`
- `chore: bump dependencies`
- `docs: update README example`

One logical change per commit. Both trunks take merge commits only, so a PR is
never squash merged or rebase merged. Tidy a noisy branch before review.

## Releases

A maintainer cuts each release on `main`:

1. The changelog section moves out of `[Unreleased]`.
2. `package.json` takes the new version in the same commit.
3. That commit gets an annotated `v<version>` tag.
4. A maintainer publishes the package to npm. CI does not publish.

## Questions

Open an issue with the bug report or feature request form. Report a security
problem privately, as [`SECURITY.md`](SECURITY.md) describes.
