---
paths:
  - "**/*graphql*"
  - "**/graphql/**"
---

# GraphQL

- `graphql` and `graphql-language-service` are imported by `graphql-tools.ts`
  alone, and that file only by the dynamic `import()` in `GraphqlSchemas`:
  neither is in the first bundle.
- No `monaco-graphql`: it brings `prettier` and a second Monaco. The grammar is
  Monaco's own.
- Variables are replaced in the query and in its variables first, and the JSON is
  made of the result (`graphqlPayload`).
- `WorkspaceStore.introspect` sends a `TabState.copy()` through `exchange`, so the
  open tab's trust holds. It is not history.
