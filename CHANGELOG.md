# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.10] - 2026-12-21

### Fixed
- Queries no longer throw in browsers without `AbortSignal.any`, those before Safari 17.4, Chrome 116 and Firefox 124. They keep the client's timeout alone, and an answer to a superseded query is still dropped.
- The provider keeps one client across renders of its parent, so passing `getHeaders` inline, as the README shows, no longer makes every query fetch again. A query that runs again aborts the request it replaces, and an unmount aborts the request in flight.

### Changed
- The package is developed, tested and built on Node 26.15.1. It still supports Node 24 or later for the people who install it, and its built output is unchanged.

### Security
- The development tools moved past the Vite dev server advisory. None of them ships in the package.

## [0.2.9] - 2026-10-22

### Changed

- The package is developed, tested and built on Node 26.12.1 with pnpm 11.25.0 only. It still supports Node 24 or later and any package manager for the people who install it, and its built output is unchanged.

### Security

- The development tools moved past every advisory pnpm audit reported, vitest and Vite among them. None of them ships in the package.

## [0.2.8] - 2026-10-01

### Fixed

- The README examples compile. They imported `createSchema`, which
  `@lyeve-labs/client-rest` does not export; the function is
  `upsertSchema(schema, client)`. They keyed a list on `Schema.id`, which the
  type does not have; a schema is keyed by its `name`. The Node floor reads 24.

## [0.2.7] - 2026-09-12

### Fixed

- The package manifest carries `repository`, `homepage` and `bugs`, so the npm
  page links back to the source and the issue tracker. It published with none
  of the three, which left a reader on npm with no way back to the code.

### Changed

- The declared Node floor is 24. Continuous integration has run on Node 24 for
  some time and the manifest still said 20, which described a runtime nothing
  was tested against. Node 22 consumers are no longer within the declared
  range.
- `prepublishOnly` runs the build, so a publish cannot skip the package lint,
  the dist check or the version check. All three ran only from the build
  script before, and a bare publish uploaded whatever `dist` happened to hold.
  The version check refuses when `package.json` and the CHANGELOG head name
  different versions.

## [0.2.6] - 2026-09-09

### Changed

- Documentation and shipped strings no longer carry em dashes, unicode
  ellipses or unicode bullets. Where a string is an error or a log line the
  wording changed and nothing else: status codes, machine-readable error codes
  and behavior are untouched, so a client matching on a code is unaffected.
- An elision inside a code span now uses three ASCII periods, so a reader who
  copies one gets something their tool accepts.

## [0.2.5] - 2026-09-06

### Fixed

- Supersede 0.2.4, which was published to npm from an unmerged `dev` commit and
  therefore exists under no git tag. Publishing moved off the tag in
  `ci: publish this package by hand, not from a tag` and nothing replaced the
  tag step, so a published version left no ref behind. The code users are
  running is unchanged; this release gives it a tag, a `main` merge and an
  entry here. A published version is superseded, never rewritten.

## [0.2.4] - 2026-09-02

### Changed

- CONTRIBUTING documents the branch model. It covered commits and releases but never said which branch a change starts from: work branches off `dev` and the PR goes back into `dev`, while `main` takes merges and carries the release tags.

## [0.2.3] - 2026-08-12

### Changed

- Move to node 24 and pnpm 10.33.4.
- Build against client 0.3.0, and raise the `@lyeve-labs/client` peer floor to
  0.2.1. The previous floor allowed 0.1.x, which was never published to the registry.

## [0.2.2] - 2026-08-04

### Fixed

- Import the client from its published `@lyeve-labs` scope. 0.2.1 pointed at the unpublished `@lyeve/cms-client` package and could not resolve.
- Split the `types` export condition so TypeScript resolves `.d.ts` under `import` and `.d.cts` under `require`.

## [0.2.1] - 2026-07-28

Published with no user-facing changes; repository tooling only.

## [0.2.0] - 2026-07-24

### Fixed

- Stale closure in `useClient`: replaced `useRef(...).current` with `useMemo` so the client re-creates when `config.baseUrl` or `config.getHeaders` change.
- Preserve existing data on fetch error instead of setting `null`, preventing UI flash during transient failures.
- Removed unused devDependencies (`@lyeve-labs/client-rest`, `@testing-library/jest-dom`).

## [0.1.0] - 2026-07-23

### Added

- Initial release.
- `CmsProvider` - context provider wrapping the component tree with CMS client configuration (base URL, auth headers).
- `useQuery` - reactive data fetching hook with loading/error/data state and manual refetch support.
- `useMutation` - mutation hook returning a trigger function alongside loading/error/data state.
