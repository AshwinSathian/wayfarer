---
paths:
  - "packages/core/src/{import,export,share,folder,model}/**"
  - "src/app/components/{import,har-export,collections}/**"
  - "src/app/shared/{import,share}/**"
  - "src/app/services/{import-pipeline,collection-folders,workspace-backup}*.ts"
  - "src/main.ts"
  - "e2e/*{import,export,share,insomnia,openapi,curl}*.spec.ts"
---

# Import, export and sharing

## Import

- A file is untrusted: `validateRequestContent` and `validateRows` check every
  field against what the app itself writes. An importer returns only what passed
  them, fetches nothing and throws only `ImportError`.
- A new place that offers Import uses `<app-import-menu>`, not a button of its own.
- `importText` is imported by `import.worker.ts` alone.
- A cURL command is read, never run: it expands nothing and opens no file. A new
  option that takes a value goes into `VALUE_OPTIONS` or `SKIPPED_VALUE_OPTIONS`;
  in neither, its value would be read as the address.
- `parse(buildCurl(request))` is the request, and `parseHar(buildHar(x))` the same
  requests. Keep both properties.
- YAML stays at `MAX_YAML_CHARS`, with `uniqueKeys` and `prettyErrors` off: a
  dense megabyte took a gigabyte, and both defaults are quadratic. Measure before
  raising the limit.
- The OpenAPI importer uses no parser library (maintainer, 2026-10-11) and has no
  code that could fetch a `$ref`; it must gain none (C-060).
- Insomnia and OpenAPI files become Postman's shape, and `postmanCollection` makes
  the model: one mapping. A new format of requests in folders takes the same road.

## Export

- Every export takes a request that went through `redactExport`, and names a file
  instead of reading it.
- Text is never placed where a tool reads it as an option or a file:
  `--data-raw`, not `-d`; `--form-string`, not `-F`. A new target writes each
  value through `literal` or `shellQuote`. Where a tool cannot be told "this is
  text" (HTTPie and a leading `@`), no command is written.

## Sharing

- A collection is shared as a copy. Sharing stores nothing.
- `takeShareFragment()` is called first in `main.ts`; nothing may read
  `location.hash` or `location.href` before it (C-085).
- A link has one shape, with no version field. Its text goes through
  `ImportPipeline` and the report, as a file's does.
- A new kind of address a collection sends to goes into `collectionHosts`, which
  the report lists before anything is stored (C-090).
- `SHARE_LINK_MAX_BYTES` is for chat apps, which cut longer links; browsers open
  1 MB.
