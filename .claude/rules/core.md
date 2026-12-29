---
paths:
  - "packages/core/**"
  - "packages/cli/**"
  - "src/app/services/**"
  - "src/app/state/**"
  - "src/testing/**"
---

# Core and the send

- One road sends a request: `exchange` (`packages/core/src/send/exchange.ts`)
  and `buildRequest`. The app and the CLI each supply ports. A change to how a
  request is sent goes into core so both get it; do not add a step to one adapter.
- `packages/core` has no Angular, RxJS, DOM or Node-only API. Code that moves
  there takes its tests with it. The app imports it as `@wayfarer/core`, never by
  a relative path.
- What is heavy has an entry point of its own (`@wayfarer/core/import`,
  `/codegen`, `/har`, `/library-loader`, `/run-report`, `/data-file`) and is
  fetched by a dynamic `import()` or a worker. Exported from `index.ts` it would
  be in the first bundle.
- No `HttpClient`. A user's request keeps `cache: "no-store"`,
  `credentials: "omit"` and `referrerPolicy: "no-referrer"`.
- `Last-Event-ID` (`TabState.lastEventId`), a cookie and a redirect's `Location`
  are server text: they are used as written, never put through the resolver.
- Redirects through the Local Bridge are followed by the page, a relay per hop.
  Do not move that into the bridge: the page decides where a request may go, and
  holds the cookies the next hop needs. `stayOnHost` holds for every send built
  with a vault secret (C-063).
- Route `auto` retries through the bridge only as `afterDirectSend` allows: a
  response is never sent again (C-064). A script's request and a token request
  have nobody to ask, so they get no `ask`.
- The cookie jar is for the Local Bridge only. `CookieJar.store` has the cookies
  in memory before it returns, since the next hop asks at once. A cookie that
  holds a vault secret is never written to the store. `pm.cookies` stays
  unsupported (maintainer, 2026-10-13): a script is not given the jar.
- A WebSocket (`SocketClient`) is not a `Transport`. The vault is never read for
  it; `containsSecretPlaceholder` stays in front of every `send` and every
  `new WebSocket`. Do not rely on `close`: WebKit can end with `error` alone.
  Its state is a dot and words in ink, not green, which is for a status.
- A timeout goes through `withDeadline`. `AbortSignal.any` with
  `AbortSignal.timeout` never aborted the fetch in WebKit.
- A folder's children, folders and requests alike, share one `order`
  (`childrenInOrder`, `nextOrder`, `reorderChildren`), as a Postman file's items
  do. Do not number or sort the two kinds apart.
- The order of a run (`runRequests`) is held to Newman by golden files. A change
  to `setNextRequest`, `skipRequest`, a data file or an iteration starts with a
  probe of Newman and ends in `npm run golden`.
- A variable's name may hold any character but a brace. One that is not letters,
  digits, `_`, `.` or `-` is a variable only when one has that name: a body may
  hold another language's templates.
- A spec answers requests with `FetchMock` (`src/testing/fetch-mock.ts`); a core
  spec passes a `fakeFetch`.
