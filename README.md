# @lyeve-labs/client-react

React hooks for the LyEve Core. Typed, reactive data fetching built on
`@lyeve-labs/client`.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18+-61dafb.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org)

## Quick start

1. Install the client, the hooks and the REST helpers the examples call:

   ```bash
   pnpm add @lyeve-labs/client @lyeve-labs/client-react @lyeve-labs/client-rest
   ```

2. Get an admin token. The schema routes are admin routes, so a request without
   one fails. Send the admin's email and password to your instance:

   ```bash
   curl -s https://cms.example.com/api/admin/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"email":"you@example.com","password":"<your-password>"}'
   ```

   The `token` field of the answer is the token.

3. Wrap your app in `CmsProvider` and read data with `useQuery`. Here
   `getToken` stands for wherever your app keeps the token:

   ```tsx
   import { CmsProvider, useQuery } from "@lyeve-labs/client-react";
   import { getSchemas } from "@lyeve-labs/client-rest";

   function App() {
     return (
       <CmsProvider
         config={{
           baseUrl: "https://cms.example.com",
           getHeaders: () => ({ Authorization: `Bearer ${getToken()}` }),
         }}
       >
         <SchemaCount />
       </CmsProvider>
     );
   }

   function SchemaCount() {
     const { data, error, loading } = useQuery((client) => getSchemas(client));
     if (loading) return <p>Loading...</p>;
     if (error) return <p>Error: {error.message}</p>;
     return <p>{data?.length ?? 0} schemas</p>;
   }
   ```

4. Open the page. It shows the number of schemas on the instance, such as
   `22 schemas`. A missing or expired token shows
   `Error: authentication required`.

One provider at the root, typed hooks everywhere else. No boilerplate.

---

## What's in the box

- **CmsProvider:** context provider that wraps your component tree with CMS client
  configuration. `getHeaders` is called on every request so auth tokens stay fresh.
- **useQuery:** reactive data fetching hook. Runs on mount, returns `{ data, error,
loading, refetch }`. Preserves existing data on fetch errors to prevent UI flash.
- **useMutation:** mutation hook returning `[trigger, state]`. Loading/error/data
  tracked per invocation.
- **Stable client:** the client changes only with `baseUrl`. Each request reads the
  latest `getHeaders`, so an inline function sends fresh headers without a refetch.
  A query that runs again aborts the request it replaces.

## Requirements

- **Node 24** or newer
- **React 18** or newer
- **[@lyeve-labs/client](https://www.npmjs.com/package/@lyeve-labs/client)** `>=0.2.1`

## Install

```bash
pnpm add @lyeve-labs/client @lyeve-labs/client-react
# or npm install @lyeve-labs/client @lyeve-labs/client-react
# or yarn add @lyeve-labs/client @lyeve-labs/client-react
```

The examples below fetch through the REST helpers, which ship separately. Add
`@lyeve-labs/client-rest` if you want them, or pass any fetcher of your own.

## Use

### Provider

Wrap your app once at the root:

```tsx
import { CmsProvider } from "@lyeve-labs/client-react";

function App() {
  return (
    <CmsProvider
      config={{
        baseUrl: "https://cms.example.com",
        getHeaders: () => ({ Authorization: `Bearer ${getToken()}` }),
      }}
    >
      <YourRoutes />
    </CmsProvider>
  );
}
```

### useQuery

```tsx
import { useQuery } from "@lyeve-labs/client-react";
import { getSchemas } from "@lyeve-labs/client-rest";

function SchemaList() {
  const { data, error, loading, refetch } = useQuery((client) =>
    getSchemas(client),
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {data?.map((s) => (
        <li key={s.name}>{s.display_name}</li>
      ))}
    </ul>
  );
}
```

### useMutation

```tsx
import { useMutation } from "@lyeve-labs/client-react";
import { upsertSchema } from "@lyeve-labs/client-rest";
import type { Schema } from "@lyeve-labs/client";
import type { FormEvent } from "react";

function CreateForm() {
  const [create, { loading, error }] = useMutation((client, schema: Schema) =>
    upsertSchema(schema, client),
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await create({
      name: "articles",
      display_name: "Articles",
      fields: [
        {
          name: "title",
          field_type: "text",
          required: true,
          unique: false,
          indexed: true,
        },
      ],
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create"}
      </button>
      {error && <p>{error.message}</p>}
    </form>
  );
}
```

## API

### CmsProvider

```ts
interface CmsConfig {
  baseUrl?: string;
  getHeaders?: () => Record<string, string>;
}

<CmsProvider config={config}>{children}</CmsProvider>
```

### useQuery

```ts
function useQuery<T>(
  fetcher: (client: HttpClient) => Promise<T>,
  deps?: unknown[],
): {
  data: T | null;
  error: Error | null;
  loading: boolean;
  refetch: () => void;
};
```

Runs `fetcher` on mount and whenever `deps` change. Returns `refetch` for manual
re-execution.

### useMutation

```ts
function useMutation<T, V>(
  mutator: (client: HttpClient, vars: V) => Promise<T>,
): [
  (vars: V) => Promise<T>,
  { data: T | null; error: Error | null; loading: boolean },
];
```

Returns a trigger function and the current state. Pass every value the mutation
needs through `vars`, because the trigger keeps the `mutator` from an earlier
render.

## Local development

```bash
pnpm install            # install dependencies
pnpm test               # run unit tests
pnpm check              # type-check
pnpm build              # tsup + publint -> dist/
```

## Project layout

```
src/
  index.tsx          # CmsProvider, useQuery, useMutation
tests/               # vitest test suite
```

## Versioning

`@lyeve-labs/client-react` follows [SemVer](https://semver.org). While under `1.0`,
breaking changes bump the **minor** version. Additive changes bump the **patch**.
Every release is logged in [`CHANGELOG.md`](CHANGELOG.md).

## Contributing

Bug reports and feature requests are welcome. See
[`CONTRIBUTING.md`](CONTRIBUTING.md) for the development setup and conventions.

## License

MIT. See [`LICENSE`](LICENSE).
