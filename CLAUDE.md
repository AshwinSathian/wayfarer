# Wayfarer: rules for agents

Wayfarer is a local-first API client: Angular 22 (zoneless, signals,
standalone), IndexedDB, no backend. The rules below are the ones this
codebase is held to. `CONTRIBUTING.md` has the same code-style rules for
people. The planning and design documents (the plans, audits and design
research) are kept outside the repository; the public roadmap is
`docs/roadmap.md`.

## Commands

```bash
npm run lint            # ESLint, type-aware
npm run format:check    # Prettier (npm run format writes it); see "TypeScript"
npm run test:ci         # Vitest in headless Chromium, with the coverage gate
npm run build           # production build + service worker
CI=1 npx playwright test --project=chromium --project=claims-chromium   # e2e against the built app (run the build first)
npm run bridge:test     # packages/bridge (Node test runner)
npm -w packages/core test            # packages/core: Vitest in Node, lines >= 90%
npm -w packages/core run typecheck   # packages/core compiles without the DOM types
npm run test:scripts    # scripts/ and e2e/support
npm run check:claims    # every documented claim has a ledger row and a test
npm run check:csp       # index.html and _headers match security/csp.json
npm run check:tokens    # src/design-system/tokens.css and tokens.ts are what packages/tokens gives
npm run check:compat    # docs/postman-compatibility.md is what the compatibility matrix gives
npm run check:readme    # README's feature list is docs/claims.md (npm run gen:readme writes it)
npm run check:links     # every doc link leads to a file; README links every doc
npm -w packages/core run mutation    # Stryker on the resolver, the redactor and the vault's crypto (3 minutes)
npx knip                # no unused files, exports or dependencies
```

Run lint, unit tests, build and the Chromium e2e before opening a PR. CI
runs everything but the browser tests on each PR and each push to `main`.
The browser tests (e2e in Chromium, Firefox and WebKit, and the design
capture) are `e2e.yml`, run by hand (maintainer, 2026-10-26, while the
design overhaul is under way): no PR runs them, so the e2e you run locally
is the only one a PR gets. For a change to CSS, layout, a template, a
transport or the service worker, run the affected specs in all three
engines locally (`npx playwright install` once, then drop the `--project`
flags): WebKit and Firefox differ in ways Chromium does not show
(scrollbar width, focus, fonts, `AbortSignal`, WebSocket errors).

A session ends when its PRs are merged and `gh workflow run e2e.yml` on
`main` is green. Something red there is fixed
in a new PR, and the run is made again. `deploy.yml` deploys only a commit
with a green `e2e.yml` run.

After switching to a branch whose `package.json` differs, run `npm ci`.
`node_modules` from another branch fails the build in ways that look like
code errors.

## Naming and structure

- Files: hyphenated, no type suffix. `collections-sidebar.ts` with
  `.html`, `.css`, `.spec.ts` beside it. Never `.component.ts`,
  `.service.ts`, `.util.ts`, `.models.ts`. Only `.spec.ts` and `.worker.ts`
  keep a dotted suffix.
- Classes: no `Component`, `Directive` or `Service` suffix. A service is
  named for what it does or holds: `CollectionsStore`, `RequestExecutor`,
  `TransportRouter`, `SecretCrypto`. Repositories are `XRepository` in
  `x-repository.ts`.
- Selectors: `app-` for features, `ui-` for the widgets in `src/app/ui`.
- `CHANGELOG.md` is history and uses the names from
  before the October 2026 rename (`main.service.ts` / `MainService` became
  `http-transport.ts` / `HttpTransport`, which P2.3 replaced with the
  transports in `packages/core`; otherwise drop the suffix). Do not
  rewrite history.
- Do not reorganise the top-level folders (`components`, `services`, `data`,
  `shared`, `ui`): code moves from them into `packages/core`.

## The site and the app's address (phase W)

- The deploy is `dist/deploy` (`scripts/build-deploy.mjs`, the last step
  of `npm run build`): the site's build (`packages/site`, Astro's static build to
  `packages/site/out`) at the root and the app's (`dist/wayfarer/browser`) under `app/`. Wrangler, the
  e2e server and the release tarball serve or pack that folder. A test
  that reads a file of the app's build still reads `dist/wayfarer/browser`.
- The app is at `/app/` (`baseHref` in `angular.json`). Every address the
  app makes of its own files is relative to `document.baseURI`: `sw.js`
  with the scope `./`, the manifest, the licences, the OAuth callback
  (`oauthRedirectUri`). The Trusted Types policy reads a script URL against
  the base too. Do not write a path from `/` in the app.
- The service worker's scope is the app's folder: `src/sw.ts` reads it
  from its registration; the manifest's paths are the build's.
- What must be at the origin's root (`_headers`, `/.well-known/security.txt`)
  is in `packages/site/public`.
- A missing path is the site's `404.html` with a 404
  (`not_found_handling: "404-page"`); the app has no addresses of its own
  past `/app/`. `prod-server.mjs` does the same, and redirects a folder
  without its slash (`/app`) with a 307, as Workers do.
- The site is Astro 7 with Tailwind 4 (`@tailwindcss/vite`), every page
  prerendered to files (`packages/site/astro.config.mjs`): no adapter, no
  framework integration (no React), no `client:*` island, no client
  router. A page is a `.astro` file in `src/pages` inside
  `src/layouts/Base.astro`, which writes its head (title, description,
  canonical, robots, the cards); `/sitemap.xml`, `/llms.txt` and
  `/llms-full.txt` are endpoints there (`.ts`). Nothing is inlined:
  `inlineStylesheets: "never"`, `assetsInlineLimit: 0`, and no
  Astro-processed `<script>`. What a page does in the browser is a script
  file of the site's own in `public/` (`site.js`: the theme toggle, the
  landing's record of what the page fetched (Resource Timing, written as
  text only), the recordings' Play and the sections' entrances, which move
  and never fade; `docs-search.js`; `claims-ci.js`), found by a `data-`
  attribute and loaded as `<script is:inline src="/x.js">` (external: the
  only use of `is:inline`). The site loads nothing from another origin and
  has no `'unsafe-inline'` (`security/csp-site.json`, `e2e/site.spec.ts`).
  Write no `style` attribute, no `on*` attribute and no inline script; a
  test reads every built page for all three. Structured data is
  `JsonLd.astro` (`type="application/ld+json"`, the one inline script
  allowed). `.astro` files are not linted or formatted by a tool: write
  them as Prettier would.
- Each page's social image (`/og/<path>.png`, 1200 by 630) is drawn after
  the build by `social-images.mjs` from the built page's title and
  description: SVG text laid out by measuring each word with resvg, which
  draws it, in the site's face (its WOFF files unwrapped to TrueType with
  `node:zlib`); no browser, and no layout library (satori pinned an
  `fflate` that `npm audit` flags).
- The site's colours, faces, radii, motion and type scale are the app's
  tokens (W5.1): `npm run gen:tokens` writes `packages/site/src/styles/tokens.css`
  (never edit it), with the site's own type scale (`type-site-*`, the
  `site-type` group of `base.tokens.json`) as Tailwind utilities.
  `global.css` names tokens in its `@theme` and writes no colour or face
  but in the `@font-face` rules that load the tokens' faces (the token
  test, which reads `.astro` classes too); actions are ink, as the app's
  are (DQ11). The site's faces are the app's: Figtree for the text,
  Bricolage Grotesque (`font-display`) for the `type-site-*` titles and
  the prose headings, each one variable file from `@fontsource-variable`,
  and JetBrains Mono for code.
  `scripts/contrast.test.mjs` holds the site's text on its surfaces.
- The site's theme and mark are the app's: the layout loads
  `/app/theme.js` in its head, the toggle stores `wayfarer:theme`, and the
  mark is the brand's (`packages/tokens/brand/`, D2.4): drawn inline in
  each theme's ink (`app-mark`, the site's `Mark`), the favicon and the
  installed app's icons copied from that folder into the app's build
  (`angular.json`'s assets). A brand file is written from the tokens
  (`npm run gen:tokens`, `npm run gen:brand`), never by hand.
- The landing's first screen is the product (S7): the route strip drawn by
  `RouteDrawing.astro` from the app's tokens (`--route`, `--ink`) and the
  words of `packages/core/src/strings.ts`, beside the headline, and the
  app's picture starting above the fold at 1440 by 900 and 390 by 844
  (`e2e/site.spec.ts`). The landing names no other product outside its
  comparison table, whose cells carry source and date; the glossary's
  Postman allowance is for the file format in the docs, the compare pages
  and the importers, no longer `index.astro`. The pictures are
  `scripts/site-screenshot.mjs`'s and the clips `scripts/site-record.mjs`'s,
  from the real app: take both again when a screen they show changes.
- A sentence of the site that says what Wayfarer does names its claims
  (`<Claims ids={[...]} />`, `packages/site/src/components/Claims.astro`;
  a blog post's `<!-- claims C-NNN -->`), out of sight: it draws a
  `hidden` span whose `data-claims` the tests read, and the build fails on
  an ID `docs/claims.md` has not got. `e2e/site.spec.ts` holds every ID
  named to the ledger, and no page a reader opens shows one (maintainer,
  2026-11-05, PLAN-design row 1.74). The claims page is one link, the
  footer's "How we test what we say": no chip, ID or second link to it on
  the landing or in the header. The
  pictures of the app are `scripts/site-screenshot.mjs`'s: take them again
  when the app they show changes. Lighthouse (mobile) holds the site to
  95, 100 and 100 (`check-lighthouse.mjs --site`).
- The docs are pages (`/docs/<name>/`, from `docs/**/*.md`, but the roadmap,
  which is `/roadmap/` alone): write a link to
  another doc as its file (`auth.md#oauth`), as GitHub reads it;
  `doc-links.mjs` makes it the page, and `markdown.mjs` (marked, GitHub's
  heading ids) renders it. The search (Pagefind) is under `security/csp-docs.json` on `/docs/*` and `/pagefind/*` (its
  worker has its script's policy). `npm run check:site-links` follows every
  link of the built site to itself.
- The changelog (`/changelog/`) and the roadmap (`/roadmap/`, from
  `docs/roadmap.md`, `roadmap.mjs`) are built from the files. The claims
  page's "Last CI" column reads `/ci-run.json`, which `deploy.yml` writes
  beside the tested files; `claims-ci.js` writes it as text only.
- The synthetic monitor runs the latest release's tests (`v*` tag), not
  `main`'s: production runs a release, and `main` may have moved paths.

## packages/core

- `@wayfarer/core` is the engine the web app and, later, the CLI share. The
  app imports it by that name (a `paths` entry in `tsconfig.json` and
  `tsconfig.spec.json`), never by a relative path.
- No Angular, no RxJS, no DOM and nothing only Node has. Its `tsconfig`
  has no DOM types, so `document` does not compile; ESLint refuses
  `@angular/*`, `rxjs`, `node:*`, `process` and `Buffer`.
- Code that moves there takes its tests with it. Core's gate is 90% of
  lines; `src/app` stays at 70%.
- Export what the app uses from `packages/core/src/index.ts`.
- Requests leave through a `Transport` (`packages/core/src/transport/`):
  `FetchTransport`, or `BridgeTransport` when the Local Bridge is on;
  `TransportRouter` picks. No `HttpClient` and no `@angular/common/http`
  anywhere. A user's request is sent with `cache: "no-store"`,
  `credentials: "omit"` and `referrerPolicy: "no-referrer"`; keep all three.
- An event stream (P5.6) is read by the same `FetchTransport.send`, when
  the caller gives `onEvent` and the response is `text/event-stream`:
  `readEventStream` gives each event as it comes and keeps the first
  megabyte as the body. The timeout ends at the headers (`arrived`), and an
  abort after them is a stop: a response, not a `TransportError`. The
  bridge cannot stream; its whole body is parsed with `parseEventStream`.
- What a server sent is never a template. `Last-Event-ID` on a reconnect is
  `TabState.lastEventId`, put in by `assemble` as it is: through the
  resolver a server could name `{{token}}` or a vault secret and be sent
  its value. The same holds for anything else of a response that goes into
  a later request.
- A WebSocket (P5.7) is `SocketClient` (`src/app/services/socket-client.ts`)
  over the browser's own `WebSocket`, for a tab whose address resolves to
  `ws:` or `wss:`; its state is `TabState.socket`, in memory only. It is
  not a `Transport`: there is no request to build. The vault is never read
  for it, and `containsSecretPlaceholder` refuses an address or a message
  with a secret's reference (C-007): keep that check in front of every
  `send` and every `new WebSocket`. `connect-src *` admits `ws:` and `wss:`
  in three engines (measured, and asserted in `e2e/websocket.spec.ts`).
- WebKit ends a WebSocket to a port it refuses with an `error` event alone:
  no `close`, and `readyState` still 0 when the event fires. `SocketClient`
  looks at the socket again 500 ms after an error. Do not rely on `close`.
  Its state beside Connect is a dot and words in ink (`.socket-dot`: a ring
  is not connected, half filled is connecting, filled is connected), not
  green, which is for a status; the WebSocket form is at most 45 rem wide.
- Redirects (P5.4): a browser follows a direct request's unseen. Through
  the Local Bridge, which follows none, `BridgeTransport` makes each hop a
  relay of its own when the caller asks (`TransportOptions.redirects`, at
  most `MAX_REDIRECTS`) and lists them in `ResponseEnvelope.redirects`;
  `nextHop` (`packages/core/src/transport/redirect.ts`) is the rule for a
  hop. `exchange` sets `stayOnHost` for a request with anything in
  `BuiltRequest.secrets` (claim C-063): keep it for every send that is
  built with the vault. A `Location` is read as an address, as the server
  wrote it, and never goes through the resolver. Do not move the following
  into the bridge: the page decides where a request may go, and the page
  holds what the next hop needs (P5.3's cookies). The chain is the tab's
  (`TabState.responseRedirects`) and is not stored.
- Routes (P6.4): a request goes by `routeOf` (`@wayfarer/core`): its own
  `settings.route`, else its collection's `route`, else the device's
  (`BridgeSettings.config().route`, default `auto`). Absent is inherit.
  `WorkspaceStore` hands it to the executor with the question a send may
  ask (`askRoute`), and the executor hands `TransportRouter.send` a
  `RoutePolicy`, which says back where the request went (`took`). `auto`
  sends from the page and, after a `network` failure only (not a timeout,
  not a stop) and with a bridge token in the tab or the vault, asks
  `afterDirectSend` (D7): through the bridge at once when a preflight was
  needed or the method is GET, HEAD or OPTIONS, otherwise only on a yes. A
  response is never sent again (claim C-064). A script's request and a
  token request have no one to ask: give them no `ask`. Each response
  carries its route to the badge (`TabState.responseRoute`).
- Cookies (P5.3): the jar is `CookieJar` (`src/app/services/cookie-jar.ts`)
  over the rules of `packages/core/src/cookies/jar.ts` (RFC 6265, no public
  suffix list), kept in the `cookies` store. It is for the Local Bridge
  only: `BridgeTransport` asks it before each hop and tells it after
  (`TransportOptions.cookies`), reading `Set-Cookie` from the bridge's
  list of headers, one entry each. `CookieJar.store` has the
  cookies in the page before it returns: the next hop asks at once.
  `exchange` is the one that hands the jar to a transport: each
  value that went out is a credential to the redactor (`cookieValues`), a
  cookie that names a secret's reference is left out (C-007), and a cookie
  whose value holds a vault secret of the request is never written to the
  store. A cookie's value is never a template. `pm.cookies` stays
  unsupported (maintainer, 2026-10-13): a script is not given the jar.
- One road sends a request (P6.5): `exchange`
  (`packages/core/src/send/exchange.ts`) runs the scripts, stores what they
  set, has the request built, checks the wire (C-007), sends it by its
  route, runs the assertions and masks what history keeps; `buildRequest`
  (`send/build.ts`) replaces the variables, reads the vault, asks C-053's
  question, applies the auth and signs. Each takes what is not its own as
  ports. The app's are `RequestExecutor` and `WorkspaceStore`'s
  `buildRequestForExecution`; the CLI's are its own. A change to how a
  request is sent goes into core, so both get it: do not add a step to one
  adapter.
- A transport takes a signal and a timeout through `withDeadline`. Do not
  swap it for `AbortSignal.any([signal, AbortSignal.timeout(ms)])`: in
  WebKit that signal never aborted the fetch ("a request that outlasts the
  timeout" in `e2e/transport.spec.ts` fails with it).
- A spec that sends a request answers it with `FetchMock`
  (`src/testing/fetch-mock.ts`); a core spec passes a `fakeFetch` to the
  transport.

## Sharing (T1)

- A collection is shared as a copy: a file (`exportCollectionJson`'s text) or
  a link. Sharing stores nothing: no store, no `meta` record.
- The link's codec is `packages/core/src/share/link.ts`: the file,
  `deflate-raw`, AES-GCM-256 under a random 32-byte key, as
  `#share=<base64url(iv ‖ ciphertext)>`, with `&key=<code>` only when the
  sender ticks it. `parseShareFragment` refuses any other fragment;
  `openShareLink` refuses a changed byte, more than 10 MB decompressed and
  anything but a `wayfarer/collection` file. One shape, no version field.
- `main.ts` calls `takeShareFragment()` first: the fragment leaves the
  address bar (`history.replaceState`) before anything reads the address.
  `App` opens it, and a `hashchange` of the open app is taken the same way.
  Nothing may read `location.hash` or `location.href` before that call.
- A link's text goes to `ImportPipeline` (`openLink`, `openWithCode`, then
  `stage`) and from there through the import worker and the report, as a
  file's does: nothing is written before Import.
- The report's hosts are `collectionHosts` (`@wayfarer/core`): each
  request's address and each OAuth 2.0 address, filled in by the
  `VariableResolver` with the collection's and folders' variables, read by
  `URL` on the road each takes (`normalizeUrl`, or as written for `ws:`).
  A new address a collection sends to goes there.
- A link may be `SHARE_LINK_MAX_BYTES` (12 kB) long: every engine opens 1 MB;
  chat apps cut it (T1.4, #642).

## Composer

- The request being composed is one `Draft` (`@wayfarer/core`) in
  `WorkspaceStore` (`src/app/state/workspace-store.ts`), with the response
  it last received. A saved request holds the same fields
  (`RequestContent`): `store.load()` takes one and `store.snapshot()` gives
  one back, to save or send.
- `src/app/components/composer/` holds one component per part of the
  request. `ComposerView` holds what they share that is not the request:
  the open tab, whether the password shows. A file there stays under 400 lines and a
  template under 250.
- The route strip (`route-strip.ts`, S4a) is under the address row and is the
  one place the app says where a request leaves from: no "Sends to", no
  route badge, no "Editing ..." row (the tab's tooltip has its words). What
  it says is `stripView` and `addressProblem` (`packages/core/src/send/strip.ts`),
  in the words of `strip` and `sent` (`strings.ts`): before a send the route
  setting (`ROUTE_NAMES`; the stored value `direct` is shown "From this page"),
  the host, and the vault secrets the request names, by the variable that
  holds them: the vault is read after the pre-request scripts, so the strip
  never reads it and never counts it. After a send it is the record: the
  road taken and "N secrets sent, masked in history and exports" (never
  "not sent", C-007). The line under it is always there (the fault, or what
  else the request has), so a problem moves nothing; its height (a small
  button's, 24 px, so the offer's button fits in it) and the
  words' two lines are fixed, not what they say. An offer is one row with its
  button from 24 em of window up: its words are cut at the tail before the
  button goes under them; narrower, or with larger text, they wrap. Below 34 em of the
  composer's own width (`Composer.compact`, from the `ResizeObserver` that
  stacks the response, not a window breakpoint) it is two rows in the wide
  strip's order: the path (the same drawing, 7.5 rem, its row wrapping at
  larger text) with the host beside it, then one line of words ("Sent from
  this page · 1 variable") and the fold, a `button` with words ("Show the whole
  route", `aria-expanded`) whose accessible name is those words and then the
  whole strip. The words wrap and the button is never wider than the strip. It
  is drawn after the mark: an origin, a block on the line when a secret is
  named, the host, in one shape (the same drawing at every width, so a 400 px
  crop holds all of it) that takes the width of the request's column in the
  wide form, its host under its end; variables and scripts sit beside it from
  a 70 em window, else under it. A send that got no response draws the path
  broken (`StripView.broken`): the line stops three nodes short of the host,
  a cross stands in the gap and the host's node is a dashed outline, in the
  ink, so that it is told from a whole path by shape and not hue; the words
  are "Not delivered: tried from this page" ("No answer" for a timeout,
  "Stopped" for a stop). A reply of any status, a 404 or a 500, is a whole
  path (the request reached the host); the status line carries its class
  (`statusMark`: a glyph of its own shape and a word). "No address yet" is
  words, not a value: the sans face. Its colours are `--route` and
  `--route-text`. Do not give the strip `container-type`: in Firefox it left
  a select's list "not stable" for good (accessibility.spec). The strip is not drawn
  for a run, Environments or a collection's settings. A new thing a request
  says about itself goes into `StripInput`, not into a row of its own.
- A route is said in three words wherever it is a choice: Auto, From this
  page, Local Bridge (`ROUTE_OPTIONS`); what a send did is "Sent from this
  page" or "Sent through the Local Bridge". The stored `Route` value stays
  `direct`, and `ExchangeRecord` stores the route as a value: the headline
  (`recordHeadline`) is said, never stored.
- The composer has tabs (P5.1). `Tabs` (`src/app/state/tabs.ts`) holds one
  `TabState` per tab and which is open. `WorkspaceStore`'s draft and
  response, `RequestSave.loadedCollectionRequest` and the scripts
  `ScriptTrust` holds back are the open tab's: each is `forwarded` to that
  tab's signal. What belongs to one request goes into `TabState` and is
  forwarded; a signal of a root service is shared by every tab. A forwarded
  signal is not bound two ways in a template (`[(x)]`): bind and listen.
- A send holds the tab it was started in (`WorkspaceStore.send`, session
  5B): the user may open another while it is on its way. Whatever a send
  calls, from its first step to its last, is given that `TabState` and
  reads and writes it: never `tabs.active()`, a forwarded signal,
  `scopes()` or `saved.ancestors()`, which are the open tab's and may be
  another's by then. `Tabs.close` aborts the tab's `inFlight`.
- A collection run (P5.2) is a tab whose `TabState.run` is a `RunState`
  (`src/app/state/run-state.ts`); the composer shows `<app-run-view>` for
  it. Such a tab is not stored (`TabsStorage.storable`), and nothing that
  loads a request may load one into it (`ComposerView.keepUnsaved`).
- A parent's folders and requests share one `order`, as a Postman file's
  items do: `childrenInOrder` (`@wayfarer/core`) is that list, and the
  tree, `requestsInOrder` and the Postman exporter all read it. A new
  folder or request takes `nextOrder` of both stores' indexes, and a move
  is one write of both kinds (`reorderChildren`). Do not number or sort the
  two kinds apart.
- The order of a run is `runRequests` in `packages/core/src/run/`, which
  sends nothing and is held to Newman by the golden files of
  `packages/core/test/fixtures/run` (`npm run golden`). A change to what
  `setNextRequest`, `skipRequest`, a data file or an iteration does starts
  with a probe of Newman and ends in those files. `CollectionRunner` hands
  it `WorkspaceStore.sendForRun`: one request from a `TabState` that is in
  no strip, through `exchange`, the same function a send goes through. Do
  not give a run a sender of its own: the trust gate, the vault, the wire
  check and C-053's question are in that one road.
- A run writes nothing to history; its HAR is the masked entries the
  executor already returns (`RunState.exchanges`). The reports and the data
  file parser are `@wayfarer/core/run-report` and `@wayfarer/core/data-file`,
  each fetched by a dynamic `import()` when first asked for.
- C-053 in a run compares each request with the variables as they were when
  the run started (`WorkspaceStore.startRun`), and a yes holds for that host
  until the run ends. It compares one run: do not word it as more.
- A second tab of a request is `TabState.copy()`: it keeps the binding and
  the held scripts, so its scripts are trusted as the original's are. Do
  not make a tab from a draft alone: unbound, its scripts would run.
- A tab's `bound` is a copy of its saved request. `TabsStorage.rebind`
  binds each tab again when the tree changes (a rename, a move, a delete, a
  save from another browser tab, a folder taken, an import), by the request's
  id, as a reload does; a request that is gone leaves its tab unbound. It
  takes the digests of the scripts that may run before it changes the
  binding and holds the others: an unbound tab is "typed here", and without
  that a deleted request's unreviewed scripts would run. It never lifts a
  hold. It does not touch a draft with an edit of its own; a tab that is not
  unsaved (`!dirty()`) takes the request as it is saved now, so that it does
  not show and send the old one (loupe, 3.5.0), and the scripts of what it
  took wait for a review as any unapproved scripts do.
- `TabsStorage` (`src/app/state/tabs-storage.ts`) keeps the tabs in the
  `tabs` store: what a saved request holds, never a response, and with each
  tab the digests of its scripts that `ScriptTrust.check` allowed when it
  was written. Read back, a script whose digest is not there is held
  (`TabState.heldScripts`). Do not store "the scripts were allowed" as a
  flag, and do not let a tab read from the store run a script on the
  strength of being there: an unbound tab is otherwise "typed here".
- What is new in `TabState` and should survive a reload goes into
  `StoredTab` and `TabsStorage.record`. An effect follows only what its
  last run read: the one that notices a changed tab reads every tab every
  time (no `some` that stops early), or an edit in a later tab is never
  written.
- A test that reloads after an edit waits for the write first (`storedTabs`
  in `e2e/tabs.spec.ts`): a tab is written 250 ms after it last changed.
  After a reload the open request's name is on the page twice, in the tree
  and in its tab: find it in `getByRole("tree")`.
- Row editors bind `[(ngModel)]` to a row's own fields, so rows change in
  place. The panel then tells the store (`paramsEdited`, `headersEdited`,
  `edited`). What is computed from the draft, a tab's unsaved mark among
  it, needs the draft's signal to change: `headersEdited` replaces the
  list, `edited` the draft.
- The response pane (`src/app/components/response-viewer/`) draws one `ExchangeView`
  (`src/app/state/exchange-view.ts`; a code name, the user's words are "Sent" and "Response"):
  `liveExchange` from the response a tab holds, `recordedExchange` from a `PastRequest` (what
  `TabState.showRecorded` and History's rail read; it says in `notRecorded` which of body,
  timings and tests the entry does not hold). `ResponseViewer` gathers its inputs into the live view;
  `ResponseStatus`, `ResponseBody`, `ResponseHeaders`, `ResponseSent`, `ResponseTimings`, `ResponseTests` and `EventList`
  take that view and nothing else, and the Body tab's formatting and search are `BodyModel`
  (`body-model.ts`, made in the viewer's injection context). The parts that stand on a pane's `<div>`
  are attribute components (`div[appResponseBody]`, so that `components.css`'s `.response-body-pane > div`
  rules and `no-movement.spec.ts` still find that div). A view of a send that is not the open tab's is made
  from that send's `TabState`, never from `tabs.active()`.
- The Sent tab (`ResponseSent`, `ExchangeView.sent`) draws `sentView(history entry)`
  (`packages/core/src/send/sent-view.ts`) and nothing else: the entry `exchange` made after the redactor, live
  (`TabState.sent`, set from the send's own `TabState` with the response) or stored (`recordedExchange`, so a reload
  shows the same). It never reads a `BuiltRequest`, a vault secret or the open tab, and it unmasks and looks for
  nothing: a part that shows more than the entry holds is a leak. A new thing in it comes from `PastRequest.sent` or
  the `ExchangeRecord`, which `exchange` masks; the property tests of `sent-view.spec.ts` and the scan in
  `e2e/secrets-wire.spec.ts` (the view of the stored entry, and the page's own text) cover it. Its words are
  `sentPart` in `strings.ts`: a secret is "masked", never "not sent" (it went out as its value). Through the Local
  Bridge it says the bridge adds headers of its own: the envelope carries none of what the bridge relayed.
- The Timings tab (`ResponseTimings`) draws one strip of the send's phases against the whole, in two inks that
  alternate (no hue: hue is protocol), with a legend and a line that says where they came from (`timing` in
  `strings.ts`): the browser's Resource Timing, the Local Bridge's own (`ExchangeView.route`), or the total alone
  when the server shares none. What the phases leave out is a segment of its own, "Not measured". A recorded
  exchange says "not recorded" and draws `ExchangeRecord.durationMs`: history has no phases, and giving it a
  `timings` field is a stored-data change that is not made. `SendTimings` (`exchange.ts`) is the scripts' times, a
  different thing, shown in the Tests tab.
- History (`src/app/components/past-requests/`) is a log with a rail. A row is a `HistorySummary` (no body, no headers):
  the address with its host in bold (`addressParts`: scheme, host, rest, which join back as written, so the row's name holds the whole address), status, time, route and age; its **Details** button reads the entry by
  id (`HistoryRepository.get`) and opens `HistoryDetail`, the recorded `ExchangeView` (`ResponseHeaders`,
  `ResponseSent`, the kept body in a `<pre>`; never Monaco in a drawer) beside the list from 64 em, in its place below
  (the drawer widens by `.history-drawer.has-rail`). The search's tokens are `parseFilter` (`history-filter.ts`): a word
  `name:value` with a name that is not a token is a word (a URL's `https:`), a token with a value it cannot read is
  named and matches nothing. A new token is an entry there, in `FILTER_HELP` and in claim C-117. Focus goes into the
  rail when it opens (the list may be hidden, the choice replaced), and Escape closes the rail before the drawer: with
  focus on the body the drawer would hear it first.
- A diff (`diffExchanges`, `packages/core/src/send/diff.ts`, drawn by `ExchangeDiff`) is computed from two history
  entries and never stored. A live response is compared as the entry its send wrote (`TabState.historyKey`, read by id):
  the diff takes no `BuiltRequest`, no live response and no vault, so everything in it was masked by `exchange`; keep
  it that way, and keep `diffExchanges(stored[0], stored[1])` in the scan of `e2e/secrets-wire.spec.ts`. It compares
  status, route, request, headers and body (JSON by path, changed before removed before added, at most
  `MAX_PATH_CHANGES`, a value cut at 200 characters), says "not recorded" for what history does not keep (timings, test
  results) and does not compare a body that was not kept. Two ways in: two ticked rows in Select mode, and "Compare
  with..." in the rail (the palette's "Compare this response with..." opens the rail of the open tab's entry).
- The variable popover is `VariableChips` (`composer/variable-chips.ts`): one small button per variable of the request
  (`previewVariables`: the address, headers, body and auth), its card on hover and keyboard focus (`uiTooltip`) and one
  `popover="auto"` for a click or Enter, with the scope, the value, the holder, what it hides and the buttons that
  show it where it is set or add it (`actions`). The vault is not read: a secret is `***` (`variableCard.secretValue`)
  and `PreviewVariable` holds no plaintext. Focus goes into the popover and back to its button on close. It is not
  reached from inside the address field or Monaco (an input cannot hold an element; a hover provider needs
  `monaco-loader.ts`): the row under the address lists every variable the request uses.
- A send with no response shows `FailurePanel` (`src/app/components/failure-panel/`), made by `failurePanel`
  (`packages/core/src/send/failure.ts`) from the `ExchangeRecord` alone: a headline, a cause line, one next action
  (`FailureAction`, which `Composer.onFailureAction` does) and the browser's or the bridge's words behind Details.
  The class is read from `failure.kind`, `failure.reported`, the route and the app's first sentence: a page cannot tell
  a refused connection, an unknown name and a server that does not allow the page apart (one `TypeError`), so that is
  one class and its action is the Local Bridge, which can. A new failure goes into `failureClass`, its words into
  `failures` (`strings.ts`) and an e2e in `e2e/failures.spec.ts`; the record is not changed. The exchange record
  beside it holds what the send did (`failureShown`); a run's row and History keep the record's own failure line.
  A response that failed before anything was sent (a script's error, a declined send) has no record: the app's words
  stay in `.response-failure`'s plain line.
- A panel's host element carries the layout classes its root `<div>` would
  (`class="block space-y-6"`): a custom element is `display: inline`.

## Angular

- Zoneless and `OnPush`. Anything a template or effect reads must be a
  signal; a plain field will leave views stale.
- `input()`, `output()`, `model()`, `viewChild()`, `inject()`. No decorators
  for these, no constructor injection.
- `host: {}` metadata, not `@HostListener` / `@HostBinding`.
- `[class]`, `[class.x]`, `[style.x]`, not `ngClass` / `ngStyle`. A
  `[class]` object does not split a key holding several classes; use a
  ternary string.
- Import single directives and pipes, not `CommonModule`.
- Never write `standalone: true`. Use `styleUrl`, not `styleUrls`.
- Lifecycle hooks are synchronous: `void this.load()`, not `async ngOnInit`.
- A template listener's value is its return: one that gives `false`
  (`(keydown)="a && b()"`) has its event's default prevented. Call a
  method that returns nothing. It stopped Escape and Tab on the tabs.

## Styling and layout

- The design tokens are `packages/tokens` (D3.1): DTCG 2025.10 files
  (`base`, `dark`, `light`), colours in OKLCH. `npm run gen:tokens` writes
  `src/design-system/tokens.css` and `tokens.ts` (the colours as hex, for
  Monaco, which cannot read a CSS variable); never edit either. A colour
  must be inside sRGB (the build refuses one that is not), and a token the
  app does not read fails `packages/tokens/tokens.test.mjs`: delete it.
  `scripts/contrast.test.mjs` reads the package.
- Text is set with a type class (`type-body`, `type-footnote`, …; the scale is
  the `type` group of `base.tokens.json`, and `typography.css` is written
  from it) or, in a stylesheet, with its custom properties
  (`var(--type-footnote-size)`). Nothing is under 12 px: the token test
  fails on a `font-size` under 12 px in any stylesheet or a Tailwind
  `text-[Npx]` under it, and `e2e/type-floor.spec.ts` on any drawn text.
  Sizes are rem (U-073): no stylesheet writes a `font-size` in px, icons
  included (the token test). Working text (values, rows, tabs, controls)
  is 13 px, captions 12, prose and dialogs 14 (U-111).
- Wayfarer's faces are ChatterMeter's pair (maintainer, 2026-11-09), in
  the app and on the site: Figtree (`font-sans`) for every label, row,
  control and paragraph, and Bricolage Grotesque (`font-display`) for a
  headline, at 18 px or more and never below (overhaul S1b, kept after
  a specimen of six candidates showed none a gain): `type-title-2` for a
  dialog's, a settings pane's, a collection's and a run's title,
  `type-empty-title` for an empty state's headline, `type-wordmark` for the
  name beside the mark, and the site's titles. Working text is never set in it. Inter is the per-glyph
  fallback for Greek, Cyrillic and Vietnamese. Neither face keeps I, l and
  1 or 0 and O apart at 13 px (U-150), so the rule below carries more
  weight: the wire's face is JetBrains Mono, never under 13 px
  (`type-mono-body`): its 0 and O are a device pixel apart at 12.
- A value a user typed, or one a server sent or will read (an address, a
  header, a variable, a credential, a body field), is monospace; a name,
  prose, a passphrase or a number is not. Every text field (`uiInput`)
  says which, with `font-mono` (or a `type-mono-*` class) or `font-sans`
  (`scripts/input-fonts.test.mjs` fails on one that says neither).
- Durations and easings are the `motion` tokens:
  no stylesheet or template writes its own (`0.2s`, `ease-in-out`,
  Tailwind's `duration-150`; the token test fails). Tailwind's transition
  utilities take `--dur-quick` and `--ease-standard` from `@theme`. With
  reduced motion `animations.css` makes everything last `--dur-none`
  (0.001 ms, not 0: a length, so the end events are still sent), with no delay and
  one run; do not give a transition `!important` on a class, or it beats
  that rule. A script that moves something (`scrollIntoView` with
  `smooth`) asks `prefers-reduced-motion` itself. Nothing loops but a
  loading skeleton and the route strip's segment: that runs along the strip's
  line only while a send that has lasted 150 ms is out, and stops when the
  send ends or at the request's timeout; with reduced motion the line
  stands still, and a reply sooner than 150 ms moves nothing.
  `e2e/motion.spec.ts` and `e2e/route-strip.spec.ts` check all of it.
- Tailwind CSS 4. Its configuration is the `@theme` block in
  `src/styles.css`; there is no `tailwind.config.js`. Theme entries map
  Tailwind names onto the tokens. A token whose name is Tailwind's own
  (`--radius-md`, `--font-mono`) needs no entry: the tokens are outside any
  layer and win over Tailwind's theme, which is in one. Do not give `@theme`
  a value of its own for such a name; it was dead, and said something else.
- Only `tailwindcss/theme.css` and `tailwindcss/utilities.css` are
  imported. **No preflight**: the design system is the base. The utilities
  are imported without a cascade layer on purpose, so source order decides
  between them and the design system. Do not move either into `@layer`.
- Because preflight is off, `src/styles.css` carries the one reset the
  utilities need: `box-sizing: border-box` on everything. Do not remove it.
- `border` draws a border (Tailwind 4 sets the style). Add it only where a
  line should show.
- No focus ring (an outline), in the app or on the site, from a pointer or
  the keyboard (maintainer, 2026-11-09): `:focus, :focus-visible { outline:
  none !important }` in `src/styles.css` and the site's `global.css`. But
  what is focused must show (WCAG 2.4.7; loupe's review of 3.5.0 found 14
  of 43 Tab stops of the first-run screen unchanged, by pixels): a field
  keeps its own focus edge (`input.css`, `select.css`), a menu's or tree's
  row its fill, and every other control (a button, a link, a tab, a
  splitter) an inset 2 px edge of ink, `box-shadow: inset 0 0 0 2px
  var(--ink)` in `src/styles.css` (a filled button's takes its label's
  colour), inside the box so that nothing moves or is cut. Do not add an
  outline back, but in forced colours, which take every box-shadow away:
  there `:focus-visible` is a 2 px `Highlight` outline, inset
  (`@media (forced-colors: active)` in `src/styles.css`; the site's
  `global.css` has its own). A new kind of control draws its own focus or is in that
  rule; `e2e/focus-visible.spec.ts` (C-097) holds every control the keyboard
  reaches, in three engines, also with forced colours emulated.
- A method is its name and one glyph before it (`<ui-method-glyph [method]>`,
  `src/app/ui/method-glyph.ts`; `methodGlyph` in `shared/http`): a ring for
  GET, HEAD and OPTIONS, a bar for DELETE, a dot for every other token (a
  user's own among them), in any case. It is an inline SVG in `currentColor`,
  which is the method's `-text` token, and `CanvasText` in forced colours (no
  CSS `fill` hack). Colour is not the only cue: hues close together (PUT,
  PATCH, OPTIONS) are told apart by the glyph and the word. Only methods get
  a new glyph; a status keeps its code, and a state that was colour alone (a
  Missing variable chip, "No response") has the `warning` icon before its
  words. A tree row's method has a fixed column (`.method-tag`, 4.25 rem), so
  PATCH never touches the title.
- A status or method colour used as text is its `-text` token
  (`--status-success-text`, `--method-get-text`): the plain token is for
  fills, borders and icons, and as small text on its own tint it is as low
  as 1.85:1. What sits on the ink (Send, a checked box) is `--on-ink`.
  `scripts/contrast.test.mjs` computes every such pair in both themes and
  at both contrast levels; the e2e sweep in `accessibility.spec.ts` scans
  every view in both themes.
- Chrome and actions are ink; hue means protocol, plus the brand's route hue,
  rationed (DQ11, overturned in part by the overhaul's S1a: "chrome is ink"
  stood from 2026-10-19; the maintainer's decision of 2026-11-24 in
  PLAN-overhaul is that styling and layout may be overturned except the
  accessibility and build gates, and it now has one exception). The
  ink (`--ink`, the primary label) is Send's fill, a checked box and every
  action; Send stays ink. A `method` or `status` token carries a hue, and so
  do the `--route`, `--route-text` and `--route-fill` tokens (hue 200), which
  are drawn only on the route strip's line, the mark and the selected row's
  mark (`tokens.test.mjs` lists the files that may name them). Links stay ink
  and underlined; no button, tab, field or fill takes the route hue; hues 245
  and 290 (OPTIONS, PUT) are never a brand fill (loupe: a brand colour
  everywhere is a tell, and indigo and violet fills are another). The token
  test fails on chroma above 0.015 anywhere else. Information is the
  secondary label with a glyph, not blue. Success's green is a status (a
  code, a test that passed), never the app's own state ("Connected",
  "Saved"), and a status's tint is not a card: a test is a row whose glyph
  carries the hue, a warning a line with its glyph (the token test lists the
  files that may name green). A status code is `.status-code` with
  `statusTone(code)` (`src/app/shared/http/status-tone.ts`) wherever it is
  drawn.
- Hues are 40 degrees or more apart in OKLCH (`tokens.test.mjs`), for every
  method, status and the route, in their plain, `-text` and `-fill` tokens,
  both themes, both contrast levels. The three pairs of one meaning are
  exempt and near on purpose: GET and success (about 150), POST and warning
  (72), DELETE and error (27). The map: route 200, GET 153, POST 74, DELETE
  27, OPTIONS 245, PUT 290, PATCH 335, HEAD none. These tokens are not
  hand-set: each has a `com.wayfarer.derive` with its `hue` and `chroma`
  (cut to what sRGB holds), solved to 3:1 as plain (`hue`) and to 4.5:1 as
  text (`hue-text`) on every surface and on the hover, selected and own
  tints (`over`). Colour alone does not carry 40 degrees for a reader who
  cannot tell hues apart: the label does, and the glyph (S2b).
- The words the app says are `packages/core/src/strings.ts`, and the glossary
  in `scripts/glossary.test.mjs` bans the words it names (Verdict, Depart,
  Retry, Wire, Direct to, Postman outside import, export, scripts and the
  compare pages, internal IDs such as C-007, P4.7 or D6) in templates, docs,
  the site and every string of two words or more in a `.ts` file of the app,
  the core and the site. There is no list of offenders: a message that needs
  such a word is reworded, and a word that belongs to one place (Postman in
  the importers) is allowed by path in `BANNED`. A doc names a claim in a
  `<!-- claim:C-NNN -->` comment, never in text a reader sees (the threat
  model's rows too).
- The labels, `--ctl-boundary`, the state fills (`--fill-*`), the
  separators and the ink's hover and press are not hand-set: each has a
  `com.wayfarer.derive` extension and `packages/tokens/tokens.mjs` solves
  it from the theme's inputs (hue, chroma) against a contrast target in
  `base.tokens.json`. `prefers-contrast: more` is the same solve at the
  `more` targets, written by the build. Change a target, not a colour.
- A control's edge is `--ctl-boundary` (3:1 on every surface), never
  `--separator`; hover takes it to `--label-tertiary`, focus to a 2 px
  ink edge. Heights are `--ctl-height-sm`, `-md` and `-lg` (rem); radii
  are `--radius-xs` (a mark, a keycap), `-sm` (a control), `-lg` (an
  overlay or a container) and `-full`. The token test holds all three.
- Widget colours are the `--ctl-*` variables in
  `src/design-system/controls.css`. In both themes they must come from the
  design tokens (`--canvas-*`, `--label-*`, `--separator`), not literals.
- Nothing may be wider than the window at any width from 320 px up. The
  e2e test "nothing is wider than a N px window" checks twelve widths; add a
  width there when a breakpoint changes. A flex child that holds wide
  content needs `min-w-0`.
- A window-width breakpoint (`sm:`, `md:`) does not know how wide a panel
  is: beside the pinned sidebar a 1200 px window leaves the composer 391 px.
  A row that must not crush a field wraps by its own room (`flex-wrap` and
  a `flex-basis`), as the address row does. "the URL field has room to type
  in at N px" checks it at the same widths.
- Two widths decide the layout, both in `App.updateViewportFlags`: below
  1200 px the sidebar is a drawer over the page (`sidebarOverlay`) unless,
  from 1024 px, the user kept it beside the page (`canPin`, 280 px wide,
  `wayfarer:sidebar-pinned`, U-070), and
  below 768 px the composer's sections stack (`isMobile`). They are
  separate on purpose: pinned, the sidebar takes 352 px. Beside it an
  820 px window left the composer and the response 150 px each, and a
  1024 px window cut off the composer's fourth tab.
- A third width is the composer's own, not the window's: below 62 em of
  it the response goes under the request (`Composer.stacked`, L-6, L-7),
  and the splitter is `orientation="horizontal"`. Beside the pinned
  sidebar that is every window up to about 1,400 px. A `ResizeObserver`
  on the composer decides, not a container query: the splitter's code
  needs to know (its `aria-orientation`, which arrows move it, which axis
  a drag reads, which ratio is stored), and CSS cannot tell code. It is in
  em of the root, as the breakpoints are; 62 and not 64, since a 1,440 px
  window beside the pinned sidebar leaves the composer 1,024 px and U-003's
  split there must not flip on a pixel. Settings › General, "Response",
  overrides it (`PaneLayout`, `wayfarer:pane-layout`: by the room, beside,
  under), as do two palette commands. Each orientation keeps its own ratio
  (`wayfarer:composer-split` and `wayfarer:composer-split-stacked`, C-031).
  Playwright's desktop default, 1,280 by 720, is stacked: a test that
  needs the panes side by side sets a width that gives them room (1,100 or
  1,460 px).
- The two window widths are read with `matchMedia`, not `innerWidth`: WebKit takes a classic
  scrollbar off the width a media query sees, so the two disagreed over
  15 px. Every breakpoint, in a stylesheet or a `matchMedia`, is in em
  (75, 64 and 48 em are 1,200, 1,024 and 768 px at the default 16 px): a
  reader whose default text is twice the size has a window half as wide
  to the layout, as the boxes in rem grow with it (U-153; the token test
  fails on one in px, and `e2e/text-size.spec.ts` sets Firefox's default
  size). An e2e test of a layout "from N px" therefore uses N + 20.
- The Environments tab (S5c) is a list and a pane. The globals are the list's
  first row and open in the pane with the rows an environment has
  (`VariableHolder`, written through `changeGlobals`): there is no dialog for
  them. With no environment the pane is the empty state (`empty.environments`)
  with New environment as its one action, and Import beside it. The vault is
  set up from where it is met (the status bar, the Secrets dialog, a variable's
  lock) with the same words, `vaultSetup` in `strings.ts`.
- An empty place is `<app-empty-state [headline] [body]>` (`src/app/shared/empty-state/`), with its one action projected:
  the route strip's path small (`app-route-glyph`: an origin, a block, the host; only its line has the brand hue, the
  rest is ink), the headline in `type-empty-title` and one sentence, both from `empty` in `packages/core/src/strings.ts`.
  It is still: no animation at all, so there is nothing for reduced motion to stop. A new empty place uses it and
  gets a state in `?catalogue&empty`; do not draw a headline and a sentence by hand. A place with a second control
  (Import beside New) has it projected too, but the filled button is the one action. The collections sidebar's
  empty state is the exception: it stands beside the first step, so it has `[glyph]="false"` and an outlined New
  collection, and the first screen's one filled button is the response's Try an example (loupe, 3.6.2).
- The first-run walk (`FirstRunWalk`, `first-run-walk.ts` in the composer) starts only from "Try an example" on a
  profile without `wayfarer:first-walk`, and is the strip's three stops one sentence each, inline under the strip:
  never a dialog, never moved focus; its words are a polite region always in the page, and Escape ends it only when
  nothing else took the key. Done, Dismiss and Escape write the key; Reset all data removes it with the rest. Do not
  start it from an ordinary send: every e2e test sends from a new profile.
- The toolbar holds the environment, Environments, History and Settings
  (S4). The environment select ends in "New environment…", the way to the
  first one (it opens Environments at a name field: `EnvironmentsStore.newRequested`).
  From 768 px the status bar under the panes holds, each a button named by
  the words it shows (WCAG 2.5.3): the route as set (`Route: Auto`, `From this
  page`, `Local Bridge`: the setting, never what one send did, which is the
  response's), the vault, the backup and the theme. One name for the vault:
  with none made the button reads "Set up vault to store secrets" and there
  is no Secrets button; once made it reads "Vault locked" or "Vault
  unlocked" and Secrets, the list inside it, is a button beside it. The
  backup item reads "Not backed up" until `WorkspaceBackup.lastBackup()`
  has a time, then "Backed up 3 days ago" (C-098): it is the time of
  `wayfarer:last-backup` and nothing else (no store), and Safari's seven days
  and a browser's promise to keep the data come after it. On a phone there is
  no status bar: the lock stays in the toolbar and the rest is in Settings.
  A new control of that kind goes into the status bar and has a home in
  Settings. The words are `statusBar` in `packages/core/src/strings.ts`.
- The palette (`app-palette`) is grouped: Recent (what was run last, by item
  id, `wayfarer:palette-recent`, five, shown only with nothing typed),
  Requests, Go to, Environments, Settings, Vault, History. Nothing typed
  shows four commands of each group and no saved request: a request, a
  collection or a past request has `findOnly` and is found by typing its
  name, address or method (C-099). Choosing a request opens it and sends
  nothing. A new command takes its group in `paletteGroupOf`
  (`app-shell.ts`).
- A tab is titled by what it holds: a saved request by its name, an
  unsaved one by the end of its path (`tabTitle`: "todos/1"; the host when
  there is no path), with the whole address and, for a saved one, where it
  is kept as the tab's tooltip, which is also its accessible description.
- Settings (`src/app/components/settings/`) is a dialog with a list of
  sections and one section's pane, drawn only while it is the open one
  (`@switch`). A new setting goes into the pane it belongs to, as a
  `settings-row` of a `settings-group`; a new section is an entry of
  `SECTIONS` and a `@case`. Below 768 px the list is the dialog and a pane
  opens in its place (`settings-pane-open`), with "All settings" to go back.
  The shell opens it at a section (`openSettings("bridge")`). An e2e reaches
  a control with `openSettings(page, "Vault")` (`e2e/support/app.ts`).
- Its stylesheet is not encapsulated, since a pane may be a component of
  its own (`BridgePane`): every rule starts at `.settings`.
- `public/theme.js`, a script of its own in `<head>`, sets `data-theme` before the page has a body (F85): set
  later, a light page was drawn dark first at every load. Its rule is `Theme`'s; change both together.
- The theme is `Theme.choice`: `system`, `light` or `dark`. With no choice
  stored the app follows the system, which differs between the test
  browsers (and Playwright's Firefox gives a page its emulated scheme only
  after a context's first load): a test that needs a theme stores the
  choice (`wayfarer:theme`) before the page loads, or calls
  `page.emulateMedia` after it.
- A list of rows that is made again from other data (the params from the
  address) is tracked by `$index`, not by the row: by the row, every edit
  destroyed and rebuilt all of them, and Angular says so in the dev
  console (NG0956). Two entries of one list never share an id (NG0955).
- For any change that could move pixels (a CSS framework or dependency
  upgrade, tokens, a reset), compare before and after: a throwaway
  Playwright spec with `toHaveScreenshot` at 390, 820 and 1440 px in both
  themes, baseline taken on `main`'s build. Read the diff images. Do not
  commit the spec or its snapshots.
- Review what an upgrade tool writes line by line. The Tailwind tool turned
  preflight on, changed the cascade and rewrote words in test titles.

## Keyboard

- One list of keys: `src/app/shared/shortcuts.ts`. `SHORTCUTS` (with ⌘/Ctrl or Alt), `JUMPS` (G, then a letter, BB2) and
  `panelKeys` (the collections panel's) are what the palette's rows, Settings › Shortcuts and the tests read. A new
  shortcut goes there, never into a template as a literal; a jump names its palette command's id (`command`), and the
  shell's `paletteCommands` gives that command the keys (`jumpOf`).
- Every action a person can take has a palette command (the shell's `paletteCommands`, `reachCommands`, the sidebar's
  `commands()`); a new menu item, pane button or drawer action adds one in the same PR, or says in the PR why not.
  A command that is only sometimes there (a variable to go to, a strip's offer) is listed only then.
- A jump key (`JumpKeys`, `src/app/services/jump-keys.ts`) is a single character key, so (WCAG 2.1.4) it can be turned
  off in Settings › Shortcuts and never fires where text is typed, in a menu or list, in a modal dialog or a popover,
  with a modifier or while composing. The shell reads it on the window in the capture phase from its own construction,
  before the collections panel's C and N and the tree's letters, and stops the two keys it took: a listener added
  earlier than the shell's would read them first. A jump goes to its place by a class in `jump-targets.ts`.

## Angular Material (history)

- **Material has left the app (D3.3, plan row 1.34).** The maintainer
  decided on 2026-10-19 (D1.5) that the
  composite widgets (tree, select, menus, tabs, accordion) move to Angular
  Aria with our own styles, and dialogs, tooltips, buttons, inputs,
  checkboxes and the toolbar to the platform (`<dialog>`, `popover`, the
  native elements). The CDK stays (overlay, a11y, drag). `@angular/material`
  is not a dependency: a new widget is an Angular Aria pattern or a
  platform element in `src/app/ui`, with its catalogue state and keyboard
  e2e. Nothing may look or feel like a native element (maintainer,
  2026-10-20): a platform element is the widget's base, with none of the
  browser's own look.
- `src/app/ui` holds:
  - on Angular Aria (see "Angular Aria"): `ui-tree`, `ui-menu`,
    `uiTabList`, `uiAccordion`, `ui-select`;
  - on the platform (see "The platform"): `ui-segmented`, `UiModal` with
    `ui-dialog` and `Confirm`, `uiTooltip`, `ui-spinner`, `uiButton`,
    `uiInput`, `uiCheckbox`, `ui-file`;
  - on the CDK: `ui-splitter`.
- Built in place, without a wrapper: loading skeletons, the variable and
  usage chips (small buttons, and the variable popover), status and method
  badges, the banners, and the top bar, `<header class="ds-toolbar">` in
  the shell (styles in `components.css`), the page's banner.
- Where a moved widget's text or the plan says "as Material's", that is the
  look it was matched to when it moved, not a rule to follow Material.

## The platform

- A family D3.3 moved to the platform is the browser's element with none
  of its look, in a wrapper in `src/app/ui` with its own stylesheet, and in
  the catalogue like an Aria family. What the browser does not do alike in
  the three engines is ours, with a test each.
- Segmented choice (a few options side by side): `<ui-segmented
  aria-labelledby="…" [options]="…" [value]="…" (valueChange)="…" />`
  (`src/app/ui/segmented.ts`), a radio group of the browser's radio
  buttons, `appearance: none`, each under its option's text, which lets
  the pointer through. Angular Aria has no radio group (22.2.3). Each
  group's radios have a name of their own: with one name, two groups were
  one. The arrows are the group's: WebKit's stopped at the ends, and took
  the focus ring off the option they moved to. A test reaches an option
  by `getByRole("radio", { name })`. The chosen option is a filled ink
  segment with its label in `--on-ink` (audit 10: a thin outline did not
  read at a glance), and its keyboard focus is an inside 2 px edge, in
  `--on-ink` on the ink (`.segment:has(> .segment-input:focus-visible)`: a
  radio is in no global focus rule). The track is as wide as its options,
  never stretched by a flex column or a grid (`align-self`, `justify-self`,
  `fit-content`): two options across a dialog left the second an empty box.
  Only a choice of three or more fills the row below 30 em (a phone), where
  their words wrap.
- Dialogs and drawers are the platform's modal `<dialog>`: `<dialog
  uiModal [open]="…" (closeRequest)="…">` (`UiModal`,
  `src/app/ui/modal.ts`), shown with `showModal()`, in the top layer, the
  page outside it inert. Their styles are `src/app/ui/dialog.css`, imported
  by `src/styles.css` (a directive has no stylesheet, and the drawers are
  in the page from the start). What `UiModal` does that the browser does
  not, each with a test in `modal.spec.ts` and the catalogue's e2e:
  - focus starts on the element marked `cdkFocusInitial` (the linter
    refuses `autofocus`) while it can take focus, else the first one Tab
    reaches past a `ui-dialog`'s header Close (V7: its ring was the
    loudest thing at open); once drawn, focus that is on no control of the
    dialog (a mark disabled by its binding) is chosen again. The browser gives it back to what had it on close, in all three
    engines (an explicit return was tried and retired); if that is gone, it
    goes to the dialog still open under it (`keepFocusInDialogs`: Safari does not
    focus a button on a click);
  - Tab and Shift+Tab wrap inside the dialog; the browser's went on to its
    own toolbar after the last element;
  - Escape is read from the dialog's own element, not left to the
    browser's close (cancelled: the owner decides, through
    `closeRequest`). A popup inside that took the key first (a select's
    list, a menu) prevents it, and the dialog stays; a tooltip hears it
    first and does not stop it, so both close. With focus on
    the body (a field blurred), the topmost dialog hears it on the
    document;
  - a click on the backdrop asks to close only when `dismissable` is set,
    and only when the press began there too;
  - `show()` and `close()` act at once, for an owner that must move focus
    in the task that asked (the shell's drawers, #223); the binding then
    finds the dialog as it is. Opened and closed before a render, the
    binding sees no change and the dialog is as it was left.
- A modal dialog makes the rest of the page inert, the CDK's overlay
  container at the end of the body too. A popup that must take the pointer
  from inside a dialog is drawn inside it: the CDK's `usePopover: 'inline'`
  (beside its origin: a select's list, a button's menu) or
  `{ type: 'parent', element }` (`ui-menu` at the pointer, drawn in its
  own element); a tooltip is drawn in its host's dialog. Both are in the top
  layer, the later one drawn over.
- Dialog: `<ui-dialog header="…" [visible]="…" (visibleChange)="…">`
  (`src/app/ui/dialog.ts`) is `UiModal` with a header (its title names the
  dialog), a body and a footer (`uiDialogFooter`); `dismissableMask` lets
  a click on the backdrop close it. Escape and Close ask the owner, which
  sets `visible` to false, and the request is drawn at once, so the page
  takes the next key: until a dialog has closed, the page under it is
  inert, and a key typed straight after Escape went nowhere. `hide` comes
  in the task that closed it (`UiModal.closed`), not with the browser's
  `close` event a task later, which shut an import reopened at once. The
  page under it does not scroll. A test that goes on in the page after a
  footer button closed a dialog waits for it to close first: the page is
  inert until the next render, and Playwright's `fill` types into an inert
  field without an error. Its body is
  in the page only while it is open, but Angular makes projected content
  with the page, open or not: a Monaco editor in a closed dialog loaded
  Monaco at every start (P7.2, 300 ms of the main thread). Put an editor,
  or anything heavy, inside `@if` of the dialog's open state; the footer
  stays outside it. A composer pane with an editor is `@defer (when …)`
  its tab is first chosen, and stays.
- `Confirm.confirm(options)` makes a `<dialog uiModal role="alertdialog">`
  from code, its title the question naming what goes and `acceptLabel`
  the act ("Clear history"; required, there is no "Proceed", U-056), with
  focus on the button that backs out (`cdkFocusInitial`):
  centred, or with `anchor` a small one placed under that button (else
  against its end, else above it), where the CDK's dialog put it. Escape,
  the other button and a click outside resolve false.
- Drawer: `<dialog uiModal class="ui-drawer">` (`ui-drawer-end` at the
  right) in the shell, named by `aria-label`, its width set where it is
  used. Its content is in the page from the start, hidden while closed; a
  dialog's is made when it opens. It slides in (`--dur-enter`) and closes at
  once, as a dialog does. The shell calls the drawer's `show()` and
  `close()` from the click or key that asked.
- Tooltip: `uiTooltip="…"` on the element it explains
  (`src/app/ui/tooltip.ts`, styles in `tooltip.css`, imported by
  `src/styles.css`), with `uiTooltipPosition="above"` or below (the
  default); a `TemplateRef` makes a card of details (a past request's). It
  is the platform's `popover="manual"` with `role="tooltip"`, a child of
  the body, moved into the dialog its host is in when it shows (a
  `ui-dialog`'s projected content is made before the dialog holds it): in
  a modal dialog it takes the pointer. Not beside its host: there it
  changed what a rule of siblings found (`.response-fact +
  .response-fact`, `space-y-*`). No
  element has a `title`: that is the browser's own tooltip. What
  it does, each with a test in `tooltip.spec.ts` and the catalogue's e2e:
  - it shows on hover, not for a touch, and on focus from the keyboard as
    the CDK's `FocusMonitor` tells it: not for a click's focus or focus set
    by code (WebKit draws a ring on the first element of a dialog a click
    opened). Put it on the focusable element: an icon that explains is a
    `<span class="info-tip" tabindex="0" role="img">` named by the text;
  - text describes its host (`aria-describedby`) from the first render,
    unless it repeats the host's `aria-label` (a screen reader would say it
    twice); a card while it is shown. Empty text is no tooltip:
    `[uiTooltip]="url ? 'Copy as cURL' : ''"`;
  - it stays while the pointer is on it (80 ms to get there), follows its
    host on a scroll (Tab scrolls a host into view after it showed), and
    goes on leave, blur, a press on the host and Escape;
  - Escape is heard on the document in the capture phase and not stopped:
    before Aria's menu trigger, which stops it on its button, and the
    dialog it is in closes too;
  - `placeTooltip` puts it 8 px from its host and inside the window, on the
    other side when only that one has room, measured by its layout box
    (`offsetWidth`: its entrance scales it). Nothing of it is ever at
    (0, 0), where a headless pointer rests.
  A test finds one by `getByRole("tooltip")` and its text; a hidden one is
  not found.
- Busy: `<ui-spinner />` (`src/app/ui/spinner.ts`, styles in
  `spinner.css`) in place of a button's icon, where it says nothing (the
  button's text does), or `<ui-spinner [diameter]="28" label="…" />` on
  its own, a `progressbar` with that name. A ring of three quarters in the
  colour of the text around it, turning once in `--dur-shimmer`; with
  reduced motion it stands still as that ring. What it does that Material's
  did not, each with a test in `spinner.spec.ts` and the catalogue's e2e:
  it takes no focus (Material's had `tabindex="-1"`, which a click can
  focus), and with reduced motion it is still a ring (Material's arc
  shrank to a dot).
- Button: `<button uiButton="filled">`, `uiButton="outlined"`, `uiButton`
  (text) or `uiButton="icon"` (`UiButton`, `src/app/ui/button.ts`, styles
  in `button.css`, imported by `src/styles.css`), with `btn-secondary` /
  `btn-danger` / `btn-success` for the tone, `btn-sm` for the size and
  `btn-square` for an icon alone in a filled or outlined button; an icon
  in a toolbar or a panel's header is `uiButton="icon" class="btn-plain"`
  (34 px, grey until hovered; its icon keeps its own size class). Colours
  are the `--btn-*` variables each variant and tone sets in `button.css`.
  Send's and Save's fill stays ink when hovered and pressed, in both themes
  (`--ink-hover`, `--ink-press`, the `ink-hover` and `ink-press` targets of
  `base.tokens.json`: 13 and 11, 15 and 13 at more contrast): at 11 and 8 the
  dark ink fell to a pale grey after a click and read as disabled (audit 22).
  Only `<button>` and `<a>` can be one: a file picker is a button that
  clicks a hidden `<input type="file">`. The role, focus, Enter and Space
  and `disabled` are the element's own; the directive only names the
  variant in a class. A disabled one takes no pointer (a press goes
  through it), as Material's did: a tooltip that says why it is disabled
  goes on a wrapper (`curl-btn-wrap` in `address-row.html`). The focus
  ring follows the button's own corners (`--btn-radius`). In forced colours a button keeps its border, Send gains one,
  and `btn-plain` has none. Tested in `button.spec.ts` and the catalogue's
  e2e.
- Text field: `<input uiInput class="font-mono w-full">` or `<textarea
  uiInput>` (`UiInput`, `src/app/ui/input.ts`, styles in `input.css`,
  imported by `src/styles.css` before the type classes and the utilities).
  The element is the box: width and flex utilities go on it, and a
  `type-*` class or `font-mono` on it wins. The label is a `<label for>`
  beside it, or an `aria-label`. `field-inline` is a tree row's rename;
  `method-field` and `address-field` are the halves of the address bar,
  which draws their box; the half with focus is ringed inside it, and the
  half at each end takes the bar's inner radius so that the bar's clip does
  not cut the edge at the corner (audit 23). Focus
  is a 2 px ink edge, no ring, and in forced colours an outline. Disabled,
  it looks it (a quiet fill, the secondary label, `not-allowed`);
  read-only, its edge is dashed; `aria-invalid` makes its edge the error
  colour. A search field has no clear button, as
  Material's had none. A form field's label is one pattern: the label above
  it in `ds-form-label` (12 px), in the Body, Network and Auth tabs alike
  (audit 8); two controls in a row each carry their own ("Body type", "Body
  format"). Tested in `input.spec.ts` and the catalogue's e2e.
- Checkbox: `<input type="checkbox" uiCheckbox>` (`UiCheckbox`,
  `src/app/ui/checkbox.ts`, styles in `checkbox.css`, imported by
  `src/styles.css`), a 16 px box in a 22 px slot with Material's tick, drawn in
  `--ctl-on-primary` (3:1 on `--ink` in both themes, `contrast.test.mjs`). Its
  text is a `<label class="ui-checkbox-label">` around it (the body type,
  and a click on the text checks it), or a `<label for>` that names its
  id; one with no text has an `aria-label` (bound, `[attr.aria-label]`). A
  `<label>` holding more than the name (a title and a note) leaves the
  name to `aria-label`. The checked state, Space, `disabled` and
  `[(ngModel)]` are the element's own; read a change as
  `$any($event.target).checked`. The directive gives it `tabindex="0"`, as
  Material did: WebKit's Tab (Safari's by default) passes over a checkbox
  without one. The focus ring is the global `:focus-visible` rule's. In
  forced colours a checked box is `Highlight` with its tick in
  `HighlightText`. Tested in `checkbox.spec.ts` and the catalogue's e2e.
- File field: `<ui-file label="File to send as the body" [fileName]="…"
  (picked)="…" (cleared)="…" />` (`UiFile`, `src/app/ui/file.ts`, D3.5,
  U-059): the file chosen by name, or "Drop a file here, or" and a button,
  on the platform's `<input type="file">`, hidden, which `label` names (a
  test reaches it by that label with `setInputFiles`). No place draws its
  own "Choose file" and "No file chosen": those are the browser's words.
  What it does that the input does not, each with a test in `file.spec.ts`
  and the catalogue's e2e: it takes a file dropped on it (and prevents the
  browser opening it), the same file chosen twice is a change, and Remove
  empties it. Choose is one button whose words change, so focus stays on it
  after a choice, and goes back to it after Remove. `clearable` is false
  where a file cannot be taken back. Disabled, its text stays readable: its
  buttons say it is disabled.
- A test finds a dialog by its role and name. A closed `<dialog>` is
  hidden: `getByRole("dialog")` does not find it, and `toHaveCount(0)` is
  "closed". Playwright does not count the inert page as hidden: with a
  dialog open, `page.getByRole` finds a name in the page and in the
  dialog both (Material's dialog had the page `aria-hidden`). Look in the
  dialog.

## Angular Aria

- A family D3.3 moved off Material is an Angular Aria pattern
  (`@angular/aria`) with the app's own styles, in the component's own
  stylesheet (`tree.css`), not in `controls.css` or `material-theme.scss`.
  Aria gives roles, focus and keys; what it does not do is ours, with a
  test each.
- Each moved widget is in the catalogue (`src/app/catalogue/catalogue.ts`)
  in every state a person can put it in, and `e2e/catalogue.spec.ts` scans
  each state with axe in both themes and walks its keys. The catalogue is
  in development builds only: `src/main.ts` loads it for `/app/?catalogue`
  behind `ngDevMode`, which a production build defines as false. CI serves
  `npm run build:catalogue` (`dist/catalogue`, under the app's `_headers`)
  on port 4201; locally `ng serve` has it.
- Menu: `<ui-menu>` (`src/app/ui/menu.ts`) is Aria's `ngMenu` in the
  CDK's overlay, its items a `UiMenuItem[]`. A button opens it through
  Aria's trigger (`ngMenuTrigger #t="ngMenuTrigger" [menu]="m.menu()"`,
  and `<ui-menu #m [trigger]="t">`); a row opens it at the pointer with
  `openAt(event, restore)` from its `(contextmenu)`, which a right-click
  and Shift+F10 on a tree row both send. Its first item has focus when it
  opens. What it does that Aria does not, each with a test:
  - the items are not in `ngMenuContent`: drawn a render after the panel,
    they came after the CDK had placed the panel as empty, below a button
    where the menu did not fit;
  - Tab closes it from what opened it, so the key goes on from there:
    Firefox kept focus in the menu and Chromium moved it to the button;
  - opened at the pointer, the right button's release is not a click
    outside, and Escape, a choice and Tab hand focus back through
    `restore`; a click elsewhere leaves focus where it went;
  - its host is `display: contents`: an element in a flex row took a gap;
  - Aria hears `mouseover` only after the pointer moves in the menu: a
    menu drawn under a still pointer gets one from the browser, and Aria
    moved focus to the item there, not the first (Shift+F10 after a click
    in the same place).
- Select: `<ui-select aria-labelledby="…" [options]="…" [value]="…"
  (valueChange)="…" />` (`src/app/ui/select.ts`), Aria's `ngCombobox` on
  its own element and `ngListbox` in the CDK's overlay, styles in
  `select.css`; `options` is a `UiSelectOption<T>[]`. Name it with
  `aria-label` or `aria-labelledby` on a `<span>` (a `<label for>` cannot
  name it); bound, write `[attr.aria-labelledby]`. An optional choice is an
  option whose value is `null`, with its own label; `placeholder` is shown
  for a value no option has. Focus stays on the select while the list is
  open (`aria-activedescendant`). What it does that Aria does not, each with
  a test in `select.spec.ts`:
  - closed, the arrows, Home, End and a letter choose without opening the
    list, as Material's and the native select did, and Alt+Arrow opens it
    (Aria opens on ArrowDown): read in the capture phase, before Aria;
  - Enter, Space, a click and Tab choose the option the list is on and
    close it; Aria chooses nothing, and Enter on the chosen option unchose
    it and left the list open;
  - a key Aria took is drawn at once: it hands a key to the list at the
    next render, and a key within 10 ms of the one that opened the list was
    lost in Chromium (D1.5);
  - the overlay is inside `ngComboboxPopup`, so the list is drawn with it:
    the other way round the CDK placed an empty panel, below a select with
    no room under it;
  - the option the keys are on is scrolled into the list;
  - a press in the list is prevented, so focus stays on the select: the list
    took it, and left focus on nothing when it closed. Playwright's click is
    too quick to show it; the e2e holds the button 150 ms;
  - the popup is made in the first render (`@if (options().length)`):
    Aria's popup reads its required input when it is destroyed, and a select
    destroyed before a render threw (`app.spec.ts` found it).
- Tabs: an `ngTabs` holding a `uiTabList` (`src/app/ui/tabs.ts`, Aria's
  `ngTabList` with the app's styles in `tabs.css`) of `<button ngTab
  value="…">`, and one `ngTabPanel` per tab (class `tab-pane`, in a
  `tab-panes` div) with `[preserveContent]="true"` and its content in
  `<ng-template ngTabContent>`. Bind `[selectedTab]` and listen to
  `(selectedTabChange)`. A pane is made the first time its tab is chosen and
  kept after: `preserveContent` is false by default in 22.2.3, whatever
  Angular's guide says, and an editor in a pane must stay mounted. A
  hidden pane is `inert` (Aria) and `display: none` (ours); a shown pane is
  a Tab stop only while nothing in it can take focus (WAI-ARIA's pattern):
  Aria gives every pane `tabindex="0"`, and `uiTabList` sets `-1` on one
  that holds a control (U-090). A tab that holds a count says it in one
  grammar, `<app-tab-mark [mark]="…" />` (`tab-mark.ts`): a number or
  nothing, in a `.tab-badge` slot that is there empty and is as wide as the
  count (one digit, `0.875rem`), so a tab does not change its width as a
  header is added or a body chosen (audit 9; `e2e/tab-badges.spec.ts`
  measures it). Scripts held back for review put the warning glyph in that
  slot, with its words for a screen reader; the response's Tests tab uses the same slot, with `failed` making its
  count red and saying "(N failed)", and the glyph when the scripts did not run. No dot, no second shape: a new
  state is a count, or this glyph's place. The slot takes the place of the
  tab's end padding (`composer.css`), so six tabs are about as wide as six words were.
  The composer's request tabs are one `ngTabs` on `app-composer` (a host
  directive): the open tab's panel is the composer, and the strip gives each
  other tab an empty one, so that every tab controls a panel. A pane whose
  tab is not there is shown (Aria hides a panel only when its tab is not
  chosen): put a pane under the same `@if` as its tab. A rule for a shown
  pane reads `:not([inert])`. What
  `uiTabList` does that Aria does not, each with a test in `tabs.spec.ts`:
  - a tab chosen by code (Alt+T, the composer opening Body) becomes Aria's
    active tab, the tab stop and the one the arrows move from;
  - so does a tab focused by code, and it is chosen, as one focused by
    its keys is (Material chose a tab on any focus);
  - when the chosen value has no tab (Body, for a GET), Aria sends
    `undefined` and forgets the value: that is not passed on, and the value
    is given again when the tabs change, so the tab is chosen when it comes
    back;
  - the bar scrolls sideways and brings the chosen tab into it;
  - a click, or a key Aria took, is drawn at once (`ApplicationRef.tick`):
    Chromium took a Tab before the next render, into the pane shown before.
- Accordion: a `uiAccordion` (`src/app/ui/accordion.ts`, Aria's
  `ngAccordionGroup` with the app's styles in `accordion.css`) of
  `sections-item` divs, each a `<button ngAccordionTrigger
  class="section-header" [panel]="p">` with the app's `section-chevron`, and
  `<div ngAccordionPanel uiAccordionPanel #p="ngAccordionPanel"
  class="section-body" [preserveContent]="true">` holding an `<ng-template
  ngAccordionContent>`. A panel is made when it first opens and kept. A
  header is a `<button>`: what is in it is phrasing content (a `<span>`,
  not a `<div>`). To hold one section open from a signal, bind `[expanded]`
  on each trigger and do not use Aria's `multiExpandable="false"`: it closes
  the others first and sends their `expandedChange(false)` before the new
  one's `true`. A section that must stay open when it is closed (the
  composer's Headers) is opened again with the trigger's `expand()`: its
  binding has not changed, so Aria would not hear it again. What
  `uiAccordionPanel` does that Aria does not, with a test in
  `accordion.spec.ts`: Aria's group reads every key that reaches it, also
  one typed into a field or pressed on a button inside a panel (Space,
  Enter, the arrows, Home, End: it took them, and the field never had
  them); the panel keeps those keys, without a modifier, to itself.
- Aria's trigger takes Escape on its button and stops it, also with the
  menu closed: what must hear the key there listens on the document in the
  capture phase (`uiTooltip`).
- On a menu trigger, `[disabled]` is Aria's input, not the button's
  property, and Aria's default `softDisabled` writes no `disabled`
  attribute: give such a trigger `[softDisabled]="false"`.
- In forced colours a background is taken away: a state shown only by one
  (a selected row) needs another mark there, tested with
  `page.emulateMedia({ forcedColors: "active" })`.
- Tree: `<ui-tree>` (`src/app/ui/tree.ts`) is Aria's `ngTree`, plus what
  the collections list needs and Aria has not: one selected node, opening a
  node on a click, Enter or Space (`opened`), reorder by drag and by
  Alt+Arrow, F2, and Shift+F10 sent on as a `contextmenu` event. Its rows
  are flat: each group is a `role="none"` box beside its row, and the tree
  gives each row `--tree-depth` (0 at the top), which the row's padding turns
  into its step in, so that a row may keep something at the edge. A request's
  method does (`.method-tag`, one column at every depth; its name is stepped
  in by `.tree-request-name`, in `components.css` since this sheet does not
  reach projected rows), and a request has no toggle slot. A folder's name is
  semibold and a request's regular, under one selection style (the fill and
  the route's mark). Aria writes `aria-level`, and `level()` read in a row's
  own binding throws at first render. `[wrap]="false"`: Aria
  wraps by default, WAI-ARIA's tree does not. A click on a row with
  children opens or closes it (Aria's). Four things Aria does not do, each
  with a test:
  - it does not follow focus: a row focused by code (`focusNode`, the
    menu giving focus back) is made Aria's active row in the row's
    `(focus)`, or the keys moved on from the row focused before;
  - it reads every key that reaches the tree, also one typed into a field
    inside a row (a rename): the row stops a key without Ctrl, Meta or Alt
    from a field, and a click into one;
  - it stops every key it handles (arrows, Home, End, Enter, Space, any
    letter): a listener on `window` never hears them from a row. The
    sidebar's single-key shortcuts ("c", "n", Delete) are read on `window`
    in the capture phase, before the tree;
  - a focused row that leaves the rows (a delete) takes focus with it: the
    tree focuses the row now in its place, or the last, when focus fell to
    the body.

## Monaco

- Imported through `src/app/shared/monaco/monaco-loader.ts` only, from the
  package's entry points (`monaco-editor/editor`,
  `monaco-editor/languages/features/<x>/register`,
  `monaco-editor/languages/definitions/<x>/register`,
  `monaco-editor/features/register.all`). Never
  `monaco-editor/esm/...`, and never the root `monaco-editor`, which bundles
  every language.
- Only JSON and TypeScript/JavaScript are bundled with their language
  services, plus the XML and HTML grammars for raw bodies and responses.
  Every editor feature is registered, with `features/register.all`, before
  the first editor: a language service imports them all when it starts, and
  one registered after an editor exists throws for want of its own service
  (F71, `e2e/monaco.spec.ts`). Do not go back to single features. A new language needs its
  register import, a worker wrapper if it has a service, and a path mapping
  to the stub in `tsconfig.spec.json`.
- Its stylesheet is the separate `monaco.css` (see `styles` in
  `angular.json`), linked by the loader when the first editor mounts. Do not
  import it from `src/styles.css`: that puts 390 kB on first load.

## GraphQL

- A GraphQL body (P5.5) is `body.graphql`, a query and the text of its
  variables, sent as one JSON object by `graphqlPayload`
  (`packages/core/src/http/graphql.ts`): the variables are replaced in both texts first and
  the JSON is made of the result. An export and a script see that JSON text
  (`exportBody`, `scriptRequestOf`); a script that hands the body back
  unchanged leaves it a GraphQL body (`withScriptRequest`).
- `graphql` and `graphql-language-service` are imported by
  `src/app/shared/graphql/graphql-tools.ts` alone, and that file only by
  the dynamic `import()` in `GraphqlSchemas`: neither is in the first
  bundle ("the page the server sends holds nothing of GraphQL's libraries"
  in `e2e/graphql.spec.ts`). No `monaco-graphql`: it brings `prettier` and
  a second Monaco. The grammar is Monaco's own
  (`languages/definitions/graphql/register`); completion and validation
  are the tools', in the page, not in a worker.
- A schema is asked for by `WorkspaceStore.introspect`: a copy of the open
  tab (`TabState.copy()`, so its scripts are trusted as the tab's are) with
  the introspection query as its body, through `exchange` like any send. It
  is not history. Schemas are kept by address in `GraphqlSchemas`, in
  memory only.
- The echo server's `/graphql` answers an introspection from
  `e2e/support/graphql-schema.json`, written once from its SDL; the server
  has no dependency.

## Scripts

- A user's script is run by QuickJS (WebAssembly), never by the browser:
  no `eval`, no `new Function`, no worker that evaluates text. The CSP has
  `'wasm-unsafe-eval'` for the engine and must gain nothing else for it.
- `runScript` (`packages/core/src/scripting/host.ts`) is the engine's one
  entry: it takes the QuickJS module as an argument, so it runs in Node.
  `src/app/shared/scripts/quickjs.worker.ts` loads the engine and passes
  messages; `ScriptSandbox` owns the worker.
- The sandbox is an allow-list. What a script sees is written in
  `vm-bootstrap.ts`, as JavaScript that runs inside the VM. A new global
  goes there and into the list in `host.spec.ts`, which compares the VM's
  global with the language's built-ins plus that list.
- `require` gives the libraries of `VM_LIBRARIES`
  (`packages/core/src/scripting/libraries.ts`) and nothing else. Each is
  built into text by `scripts/build-vm-libs.mjs` (run by `npm ci`; the
  output in `scripting/vm-libs/` is not committed) and evaluated inside the
  VM, so a library reaches what a script reaches. A new one needs the
  maintainer's approval, an entry in that script and in `LOADERS`
  (`library-loader.ts`), and its name in knip's `ignoreDependencies`; its
  licence then ships by itself. `library-loader.ts` is imported as
  `@wayfarer/core/library-loader` and only by what runs scripts: exported
  from the package's index, every library became a second file in the build.
- What a library needs of a browser is given to it as an argument of its
  wrapper function (`self`, `crypto`, `EventTarget`, `Event`), never put on
  the VM's global.
- Newman is the reference for Postman's legacy sandbox and is not a
  dependency: its tree fails `npm audit` (18 advisories, 2026-10-10;
  maintainer's decision). `npm run golden` fetches a pinned version with
  `npx` and writes `packages/core/test/fixtures/postman-legacy.golden.json`,
  which is committed; `legacy-golden.test.ts` holds Wayfarer to it. Run it
  when the fixture collection changes. Do not add `newman`,
  `postman-runtime` or `postman-sandbox` to a `package.json`.
- The host object is passed to the bootstrap function and never put on the
  VM's global. A host function takes and returns strings, numbers and
  booleans, and checks each argument's type itself (`text`, `number`): a
  script can replace `String` or `JSON` under the bootstrap. No handle of a
  script's object is read by the host; write it out as text in the VM.
- `pm.sendRequest` is not a network call of the script: the worker asks
  the page (`ScriptSandbox`), and `exchange`'s `sendForScript` sends it
  through `TransportRouter` like the user's own request, after the same
  `containsSecretPlaceholder` check (C-007). Nothing else may make a
  request for a script, and the escape suite counts them. Do not describe
  that check as keeping secrets from scripts: an approved pre-request
  script can change the user's own request (`pm.request`, or a variable),
  which is built with its secrets. `ScriptTrust` is the control (D6, Q6).
- A send with scripts goes in this order, in `exchange`:
  pre-request script, its variable changes stored, the request built (and
  only then the vault read), sent, post-response script. A pre-request
  script that ends in an error stops there (`PreRequestScriptError`):
  nothing is built or sent. A failed `pm.test` is not an error.
- "Pre-request script" is several (P4.9): the collection's, each folder's
  from the outside in, then the request's own, each a run of its own with
  the variables the one before left; the post-response scripts in the same
  order. `RequestExecutionSpec.inherited` holds them, and `send` gives
  `ScriptTrust.check` that same list: what is checked is what runs. C-053's
  question compares the request before the first with the request after the
  last.
- What a request inherits is `RequestSave.ancestors()` (`ancestorsOf` in
  `@wayfarer/core`): the collection, then its folders from the outside in.
  Auth is `effectiveAuth`; a request's own `none` is not `inherit`. A
  folder's variables are the `folder` scope of the resolver, which a script
  reads through `pm.variables` and cannot write.
- A pre-request script sees the request as composed. A post-response script
  sees it as sent (`sentScriptRequest`), every vault secret masked first: a
  script is not handed a secret's plaintext by the app, in a variable or in
  `pm.request`. Keep it so when adding to what a script is given.
- When a pre-request script left the request going to another host and the
  request uses a vault secret, `WorkspaceStore` asks before the vault is
  read (plan Q6, claim C-053); a no throws `SendDeclinedError`, and the
  executor then puts back what the script set. It compares one send and
  the docs say what that misses: do not word it as more.
- A script's `set` on a protected variable (its value is one
  `{{$secret.<id>}}` reference) is encrypted into that secret by
  `exchange`'s `intoVault` and is left out of the changes that are
  stored. A locked vault refuses with a console line; it does not prompt.
  A new way for a script to write a value goes through `applyChanges`,
  which marks every change `keepSecret`: `applyVariableChanges` then never
  replaces a stored reference with a script's text, whatever this tab's
  copy of the rows said. The editor's changes are not marked.
- A value a script sets that is not text is stored as its JSON, with
  `json: true` on the variable's row (F76). `value` stays text, and the
  resolver puts it in as it is. The host believes the mark only on a value
  that parses; an importer never writes it; an edit of the value drops it.
- A script is run as a program. Only one the engine refuses for a `return`
  at the top is run again as a function's body (F77): wrapping every script
  would make a `var` at the top local for all of them.
- A script's duration is the wall time of `ScriptSandbox.execute`. The
  request's duration never includes a script's (F11).
- What `pm` offers is a row of `packages/core/test/pm-compat/cases.ts`,
  with a script that proves it. A new or changed part of `pm` changes its
  row in the same PR; the rows run in Node and in the app's worker.
  `docs/postman-compatibility.md` is generated from the rows: run
  `npm run gen:compat` and commit it, never edit it. An error that links to
  a section there (`#pm-cookies`) needs that section: the anchor is `pm-`
  and the object's name in lower case, `require`, `legacy` or `globals`
  (`sectionOf` in `scripts/gen-compat-doc.mjs`, and a test checks it).
- A script's variable changes come back as `ScriptResult.changes`, per
  scope, and are stored with `changeEnvironment`, `changeGlobals` and
  `changeCollectionVariables`. `pm.request` comes back as text the host
  checks field by field (`scriptRequest` in `host.ts`).
- The time a script waits for `pm.sendRequest` is not counted against its
  deadline, in the engine or by the page's watchdog.
- The engine and its worker are lazy: nothing imports them but
  `ScriptSandbox`'s `new Worker(...)`. They must stay out of the initial
  bundle ("the page the server sends names neither the engine nor its
  worker" in `e2e/scripts.spec.ts`).
- A worker runs one script at a time (`ScriptSandbox.take`): two sends, or
  a send beside a collection run, each get their own, and one idle worker
  is kept for the next script. Do not hand two runs to one worker: ending
  it for one would end the other.
- After a run that hit a limit the engine may be unusable: the worker is
  ended and the next run starts a new one. Do not reuse a module after
  `result.limit` is set.
- The memory limit is the maximum of the `WebAssembly.Memory` the engine
  is loaded with (`scriptMemory()`, given to `newVariant` as `wasmMemory`).
  QuickJS's `setMemoryLimit` does not hold in WebAssembly: it counts 8 bytes
  for an allocation of any size (F66). Whatever loads the engine (the
  worker, a spec, the CLI later) must pass that memory.
- A test of a limit allocates in pieces and puts the deadline far away, so
  that the limit under test is the one that is met first on a slow machine.
- The stack limit (`SCRIPT_LIMITS.stackBytes`) is not what stops a deep
  recursion in Chromium and WebKit: the browser's own stack ends first, and
  `runScript` reports that as the same limit. Raising the number changes
  nothing.
- The worker imports the engine's `.wasm` file by its path under
  `node_modules`, not by the package's `./wasm` entry: `ng serve` and the
  unit-test server hand an import that names a package to Vite, which tries
  to run the file as a module. By package name the production build worked
  and scripts failed in development.
- `vitest.config.mts` serves that file to the worker and gives worker files
  the `import()` helper Vitest's browser mode expects, for the unit-test
  server only. The built app needs neither; do not "fix" the worker for
  them.
- An e2e that runs a script asserts 0 `securitypolicyviolation` events.
- The review dialog (`script-review-dialog`) shows every script in full, numbered, in the page and not in a box that
  scrolls (the dialog scrolls), and marks each line that names `sendRequest` (`scriptFlags`,
  `packages/core/src/scripting/review.ts`; a name built at run time is not found, and the docs say so). It does not
  hold the Trust button back until the end is scrolled to: a gate on scrolling is a disabled button without a reason
  for a keyboard user, and a script's end can be skimmed past as easily as the middle. It stays the only caller of
  `approveScripts` for a review.
- Which scripts may run is `ScriptTrust` (`src/app/services/script-trust.ts`,
  plan D6): a collection's `scriptTrust.approved` lists the SHA-256 of each
  script reviewed or written here, and a script runs only if its digest is
  there. `send` asks `ScriptTrust.check()`; nothing else decides.
- Only three things call `approveScripts`: the review dialog, a save from
  the composer whose scripts were already allowed to run, and a save of a
  collection's or a folder's settings (`CollectionsStore.saveInherited`)
  when the scripts it held before were allowed to run. Anything else
  that writes requests (an importer, a restore, a sync) writes them
  unapproved, and a collection it creates or replaces gets
  `{ trusted: false }`. Do not approve in a repository's write path.
- A digest is computed before a transaction is opened, never inside it
  (WebCrypto is asynchronous, like reading a `Blob`).
- An e2e that seeds a request with scripts through `seedAndOpen` gets their
  digests seeded too; one that imports a file gets the review.

## Dependencies and the bundle

- `npm audit` reports 0 and must stay there. Fix the dependency (or its
  override); do not run `npm audit fix --force`. The one way past it is
  `ALLOWED` in `scripts/check-audit.mjs` (CI runs that script, not
  `npm audit`): an advisory no release fixes, with its reason and a day it
  stops being allowed, by the maintainer's word (2026-11-18: picomatch's
  GHSA-fc5q-39xc-vjpf until 2027-01-31). Remove the entry when a fix ships.
- The size budgets (`angular.json`, `bundle:report` in `package.json`) are
  the measured baseline times 1.10. When a change moves the baseline, reset
  them in the same PR and say why in the changelog.
- `/3rdpartylicenses.txt` ships with the app (`scripts/build-sw.mjs`).
  Angular lists direct dependencies only; a package that bundles others
  (Monaco bundles DOMPurify and marked) is added to the list in that script.
- Close a Dependabot PR that a hand-made update supersedes, with the reason.

## TypeScript

- `tsconfig.json` matches `ng new --strict`. Do not loosen it.
- No `any`, no non-null assertion where a check can return the value.
- Every promise is awaited, returned or marked `void`.
- No empty `catch` and no `.catch(() => {})`: handle the error or record it
  with `recordDiagnostic`.
- Prefer deleting code. No scaffolding for later, no fallback for an
  environment the app cannot run in.
- Prettier formats the code (`.prettierrc.json`, 120 columns; CI runs
  `npm run format:check`). Templates are formatted with
  `htmlWhitespaceSensitivity: "strict"`: Angular renders the whitespace
  between inline elements and text, and the default added and removed
  some. Prettier still puts a control-flow block on lines of its own, so
  text right after a block's `}` begins with a space: put punctuation that
  must touch the block's last output inside the block
  (`{{ $last ? ":" : ", " }}` in `request-warnings.ts`). An
  `eslint-disable-line` at the end of a line that Prettier may break goes
  above it as `eslint-disable-next-line`. Markdown is not formatted.

## Security

- Records keyed by user text (variables, headers, body keys) are read with
  `Object.hasOwn` and built with `Object.fromEntries`. `obj[key]` finds
  `constructor`; `obj["__proto__"] = x` sets a prototype.
- Text the user copies into a shell (cURL export) is quoted, and is never
  placed where the tool reads it as an option or a file (`--data-raw`, not
  `-d`; `--form-string`, not `-F`, for a multipart text part). The builders
  are `packages/core/src/export/`: `buildCurl`, and `generateCode`
  (`@wayfarer/core/codegen`, loaded by a dynamic `import()` when code is
  first asked for). Each takes an `ExportRequest` that went through
  `redactExport`, and names a file instead of reading it. A new target
  writes every value through `literal` or `shellQuote`; where a tool cannot
  be told "this is text" (HTTPie and a leading `@`), it writes no command.
- A HAR is built by `buildHar` (`packages/core/src/export/har.ts`), imported
  as `@wayfarer/core/har` by `harText` alone and fetched when a HAR is first
  asked for. It takes exchanges that are already masked: a response's
  through `redactExport` and `exportRedactor`, a history entry's as stored.
  It reads no `location` and no file, and reformats no body. A change to it
  keeps `parseHar(buildHar(x))` the same requests (`har.spec.ts`), and the
  list of fields HAR 1.2 requires in that spec.
- Imported files are untrusted: validate every field against the values the
  app itself writes (`validateRequestContent` and `validateRows` in
  `packages/core/src/model/validate.ts`). A method is any RFC 9110 token of at most 32
  characters, in upper case (`isHttpMethod`): not a list of verbs. A file must carry the format's `$id`
  (`wayfarer/collection`, `wayfarer/environments`, `wayfarer/workspace`).
- There is one version of Wayfarer and one shape of its data (maintainer,
  2026-10-19). The database is `wayfarer` at `DB_VERSION` 3 (not 1: a versionless
  `indexedDB.open` makes an empty 1), and `createStores` (`idb-stores.ts`)
  makes its stores: all of them on a browser's first open, and on a database
  at version 2 only the three that version 3 added (`shares`, `bases`,
  `changes`; T2.0, TQ9, PLAN-design row 1.77), moving no data. That is the one
  upgrade there is: `idb-upgrade.spec.ts` and `e2e/db-upgrade.spec.ts` upgrade
  a version 2 database that holds records and find every one. A tab whose code
  finds the database at a later version (`VersionError`), or whose connection a
  later version's open closes (`blocking` with a new version), stops using it
  and asks for a reload (`IdbCore.closedForUpdate`). IndexedDB makes stores
  and indexes only in an upgrade, so a change to them would not reach a
  browser that has the database: ask the maintainer before making one.
- Ids come from `newId()` in `@wayfarer/core` (`packages/core/src/id.ts`).
  No `Math.random`.
- A variable's name may hold any character but a brace (F74). A name that
  is not letters, digits, `_`, `.` and `-` is a variable only when one has
  that name; with no value it is text, and nothing asks for it.
- The endpoint field is text, not a URL: it may hold `{{variables}}`. Do not
  round-trip it through `URL`; that lower-cases and encodes placeholders.
- A file in a request body is read through `RequestFiles`
  (`src/app/services/request-files.ts`): in memory from the pick until the
  request is saved, then in the `files` store, written in the request's own
  transaction. `sweepFiles` deletes a file once no saved request names it;
  call it in any transaction that removes or rewrites requests. 50 MB a file.
  The store holds bytes and a type, not a `Blob`: WebKit did not save one.
  Read a `Blob` before opening the transaction, never inside it.
- A `{{$secret.*}}` placeholder must never reach the network, in any
  encoding (claim C-007). Extend `containsSecretPlaceholder` when adding a
  place a value can go on the wire.
- A vault secret's plaintext exists in the vault (encrypted), in memory and
  on the wire, and nowhere else. Whatever is stored, exported or copied
  goes through `Redactor` (`@wayfarer/core`) first: history, cURL, HAR, a
  collection file. A new place a request or a response is written to does
  the same, and is added to the scan in `e2e/secrets-wire.spec.ts`. The redactor also looks for what a URL's own setters
  make of a value (`urlForms`: a backslash in a path is a slash, a tab is dropped).
- `BuiltRequest.secrets` and `.credentials` are what the redactor looks
  for. A new way to put a credential into a request adds its value there.
- AWS Signature (`signV4`, `packages/core/src/auth/sigv4.ts`) is applied
  last, in `buildRequest`'s `sign`: it signs the address, the headers and the
  body's bytes as they will be sent. Nothing may change the request after
  it. It signs `Host`, its own headers, `Content-Type` and `x-amz-*` only:
  a browser adds headers the app does not write. A multipart form is
  refused, since `fetch` writes its boundary (claim C-061). Its hashes are
  WebCrypto's: with `@noble/hashes` the first bundle gained 11.5 kB, also
  when the signer was a lazy file, since the core's index reaches that
  package.
- OAuth 2.0 (P4.7): `OAuthTokens` (`src/app/services/oauth-tokens.ts`) gets,
  renews and keeps a token; what is pure is `packages/core/src/auth/oauth2.ts`.
  The token is not in `AuthConfig`. It is kept under `oauthTokenKey` of the
  auth, which is made with the variables replaced and the vault not read,
  so the name holds no secret: as a vault secret when the vault is
  unlocked, otherwise in that tab's memory. Nothing else stores one.
- A token is fetched by a send or by Get token, never by a copy or an
  export. It goes into the request after the variables are replaced (a
  token is not a template) and into `BuiltRequest.secrets`, not
  `credentials`: it is masked wherever a vault secret is, "with
  credentials" too, and a script is shown the mask.
- A token request goes out through `TransportRouter` after
  `containsSecretPlaceholder`, and is not history. A client's secret in a
  Basic header is form-encoded first (RFC 6749): that check reads Basic
  credentials percent-decoded as well.
- The sign-in window answers on the `BroadcastChannel` `wayfarer:oauth`
  from `public/oauth/callback.html`, served at `/app/oauth/callback` (plan D20); only an answer with the
  `state` made for that sign-in is taken. No `window.opener`, and COOP
  stays `same-origin`. The callback page is not the app: its script and
  style are files of its own (the CSP allows no inline one) and it imports
  nothing of the app.
- The redirect URI is `oauth/callback` beside the app (`/app/oauth/callback`),
  read from `document.baseURI`, without `.html`: Workers static
  assets serve the page there, and answer the name with its extension
  with a 307 whose query nobody promises to keep. `prod-server.mjs` serves
  it the same way; `ng serve` does not, so `e2e/oauth.spec.ts` needs `CI=1`.
- The service worker leaves every path under its scope's `oauth/` to the network
  (F69): an HTML page that is not the app goes there, or gets the same
  rule. Any other HTML answer to a navigation is stored as the app's shell.
- `OAuthTokens.tokenFor` reads the vault itself and waits for it. Do not
  leave that to the effect that follows an unlock: a send that had just
  unlocked the vault asked for a new token instead.
- A new auth type goes into `AuthConfig`, `AUTH_TYPES`, `emptyAuth`, the
  validator, `resolveAuth`, `credentialsOf`, the redactor, the Auth editor,
  the Postman importer and exporter and the Insomnia and OpenAPI
  importers. `resolveAuth` is also what finds the vault secrets a request
  needs (F81): a field left out of it is never read from the vault.
- A change to `resolver.ts`, `redactor.ts` or `vault-crypto.ts` keeps the
  mutation score at 85% or more: `npm -w packages/core run mutation`.
- The app's CSP lives in `security/csp.json`, the site's in
  `security/csp-site.json`; run `npm run gen:csp`. No `unsafe-eval`, no
  third-party origin.
- A response is shown, never run. HTML goes to `HtmlPreview`
  (`src/app/components/response-viewer/html-preview.ts`): a `blob:` of
  `previewDocument()` in `<iframe sandbox>` with no `allow-*` token, its
  `src` set from code. No `srcdoc`, `innerHTML` or `DOMParser` (Trusted
  Types sinks), and no `bypassSecurityTrust*`. A `blob:` made for the page
  to show gets a type from the fixed list in `responseViews`
  (`@wayfarer/core`) or `application/octet-stream`, never the server's:
  opened on its own, a `blob:` URL is a document of the app's origin.
  Revoke it when the response changes (`onCleanup` of the effect).
- `frame-ancestors` is `'self'`, not `'none'` (plan D25): a `blob:`
  document inherits the page's policy and WebKit applies that directive to
  the preview frame. `frame-src` is `blob:` only.
- The vault derives keys with PBKDF2-SHA-256 at 600,000 iterations (claim
  C-004) and uses the passphrase exactly as typed. The envelope format
  changes only through the plan's Vault v2 (P2.6); do not add an interim
  one. Raising the iteration count in place was a one-time decision made
  while no stored data existed; with users, it needs a migration.
- Response headers live in `packages/site/public/_headers`, the root of the
  deploy: CSP (generated; the site's under `/*`, and under `/app/*` the
  site's detached and the app's set), HSTS for this host only (no
  `includeSubDomains`, no `preload`), COOP and CORP `same-origin`. The smoke
  e2e asserts them at `/` and `/app/`.
- The Local Bridge's token is never in `localStorage` (F83): `BridgeSettings` keeps it as the vault secret
  "Local Bridge token" while the vault is unlocked and in memory otherwise, and `TransportRouter` asks for it
  with `tokenForSend`, which may ask the user to unlock the vault. Vault work there goes one after another.
- Local Bridge (`packages/bridge/`): zero dependencies; binds to 127.0.0.1;
  refuses a non-loopback `Host`; needs an allowed `Origin` and the token for
  `/relay`; caps request and response bodies; rejects a wrong argument
  instead of defaulting. Keep every one of these when changing it. One
  path relays, `/relay`, with no number in it and no protocol or list of
  capabilities in `/health` (maintainer, 2026-10-14: one path for a
  feature, nothing kept for an older version). `readPayload` checks every
  field and refuses one it does not know; `parseEnvelope`
  (`BridgeTransport`) does the same for the answer: that is what keeps a
  page and a bridge of different versions from reading each other's
  messages as their own. Change both sides in one PR. `tls` is exactly
  `{ insecure: true }` or absent, from the request's own `settings.tlsInsecure`, and what was sent
  so says it (`ResponseEnvelope.tlsInsecure`, the red pill): keep the pill
  wherever such a response is shown. A script's request and a token request
  never switch verification off. The bridge's agents are its own
  (`agentsFor`): no connection is kept, so every relay has timings, and the
  proxy variables are Node's `proxyEnv`, not code of ours. A body is bytes both ways (`bodyB64`), never text. The limit of
  25 MB holds for a response as received and as decoded. The token's folder
  is `~/.wayfarer-bridge`.
  Pairing (P6.2): `POST /pair` from an allowed origin gives the token for
  the code printed at start, once; three wrong codes in a row lock it for
  60 s, the right one included. Keep the lock and the single use. With
  `--cert` and `--key` the bridge speaks HTTPS only, and makes no
  certificate and runs no other program for one (maintainer, v1.2.59).
- A file reaches the stores by one road, `ImportPipeline`
  (`src/app/services/import-pipeline.ts`, plan P4.1): `readImportText` (the
  10 MB cap), the import worker, the report in `<app-import-dialog>`, and
  only on Confirm the write, one transaction per collection. Import is one
  menu, `<app-import-menu>` (`src/app/components/import/import-menu.ts`: File…,
  cURL command…, Link…, and what a place adds through `extra`, the sidebar's
  Folder…), wherever it is offered; it owns the hidden file input and calls
  `ImportPipeline.pick`. A new place for Import uses that menu, not a button of
  its own; nothing else writes what a file held. A file's Import ends with the
  first request of the first collection it added open in the composer
  (`ImportPipeline.addedFirst`, read by the shell; a link's Import moves focus
  to the collection's row instead). The report's words are `importing` in
  `strings.ts`. The workspace restore is the one exception, and replaces
  everything.
- An importer is a function from text to the app's model in
  `packages/core/src/import/`, reached through `importText`. It validates
  with the shared validators before it returns, fetches nothing, and throws
  nothing but `ImportError`. `importText` is imported as
  `@wayfarer/core/import` and only by `import.worker.ts`: from the
  package's index the importers would be in the first bundle ("the worker
  and the importers are not in the page the server sends" in
  `e2e/import.spec.ts`).
- A cURL command is read by `parseCurl` (`packages/core/src/import/curl.ts`),
  never run. It expands nothing (`$HOME` is text) and opens no file: a
  body or a part that comes from a file is named, or left out with a
  warning. A new option goes into `VALUE_OPTIONS`, `FLAGS` or
  `SKIPPED_VALUE_OPTIONS` there: an option that takes a value and is in
  none of them would have its value read as the address. The page decides
  "is this a command" with `isCurlCommand` alone and gives the text to the
  worker (`ImportWorkerClient.curl`); it does not load the parser.
  Text that got into the address by another way than a paste (typed, dropped,
  dictated) is the route strip's offer: `addressProblem` (`packages/core/src/send/strip.ts`) says
  "Import as request" for a command and "Use it" for `METHOD https://...`, and `Composer.takeOffer`
  does it through the same `ComposerView.pasteCurl` (C-107). Do not add a second test for "is this a command".
- "Try an example" (`Composer.tryExample`) sends once, on the user's click, to the host the empty state names
  beforehand (C-108): nothing else sends an example, and nothing sends on load.
- On a phone (`Composer.isMobile`) an empty tab opens on the Request pane, so the
  first step (`#firstRun` in `composer.html`: the example, the paste, the note) is
  drawn there too, above the sections, while there is no address (C-115); it is one
  template, and the Response pane keeps it. The response's tab bar takes 10 px
  each side of a label below 30 em of window (`tabs.css`), so its five tabs fit
  at 390 px without scrolling; the 24 px height is kept.
- Stacked (the response under the request), the split starts at 32/68 (`STACKED_SIZES`): at 820 px a
  taller composer pane was mostly empty and put the response near the fold (C-116).
- `parse(buildCurl(request))` is the request (the fast-check property in
  `curl.spec.ts`). A change to `buildCurl` or to the parser keeps it.
- A file that is not JSON is read as YAML by `parseYaml`
  (`packages/core/src/import/yaml.ts`), up to 1 MB (`MAX_YAML_CHARS`): the
  reader keeps every token as an object, and a megabyte written to be dense
  took a gigabyte. Do not raise the limit without measuring. Its
  `uniqueKeys: false` and `prettyErrors: false` stay: both defaults are
  quadratic. `maxAliasCount` is 100 (claim C-059).
- The OpenAPI importer (`packages/core/src/import/openapi.ts`) uses no
  parser library (maintainer, 2026-10-11) and follows a `$ref` only when it
  points inside the file (`#/…`): it has no code that could fetch one, and
  must gain none (claim C-060, C-001). A sample written from a schema ends
  at a schema inside itself and at `SAMPLE_VALUES` values; keep both.
- The Insomnia importer writes Postman's shape and `postmanCollection`
  makes the model from it, and the OpenAPI importer does the same: one
  mapping to the model. A new format that is
  requests in folders can take the same road.
- The report's script warnings come from `SCRIPT_SCAN`
  (`packages/core/src/import/script-scan.ts`), which a test holds equal to
  the unsupported rows of the compatibility matrix. A new unsupported row
  goes there, or into `NOT_SCANNED` with its reason.
- A write tells the other tabs which stores it touched (`IdbCore.announce`,
  called by `commitOrRollback`; a write that does not go through it calls
  `announce` itself). A store that holds what it read listens with
  `IdbCore.onChangeElsewhere` and reads again. A service injects the
  repositories it uses (`CollectionsRepository`, `HistoryRepository`, …)
  and `IdbCore`; there is no facade over them.
- Variables are changed with `changeEnvironment` (a list of sets and
  removals, applied by `applyVariableChanges` inside one transaction), not
  by writing back a copy of the rows: the copy may be older than what
  another tab stored.
- When storage is unavailable or was reset elsewhere, say so in the shell's
  banners; never fall back silently.
- Reset all data must remove everything the app stored, including every
  `wayfarer:` key in `localStorage`.
- A delete in the tree asks nothing: it returns what it removed
  (`Removed`, read in its own transaction) and `UndoNotice` offers it back
  for 10 s (U-080), in a strip over the status bar's row (`.undo-bar`) that
  covers no part of the composer, the response or the splitter, and stays
  while the pointer or focus is on it (audit 21). It is not shortened to 5 s:
  the strip hides nothing, and 10 s is the time to read the line and reach
  the button. The bar goes then, the Undo does not: ⌘Z or Ctrl+Z outside a field and the palette's
  "Undo: …" put back the last delete until the next one or a reload (loupe, live review). Where the sidebar is a drawer, a delete made in it leaves the
  drawer over the strip's start, so its words are at its end. `putBack` restores it as it was. A new delete of
  stored things takes the same road; a confirm is for what cannot be put
  back (Clear history, Reset all data, a vault secret).

## Tests

- A bug fix starts with a test that fails for the reason reported. Keep it.
- A change to a documented claim updates `docs/claims.md` and its
  `@claim:C-NNN` test in the same PR.
  Then `npm run gen:readme`: the README's feature list is the ledger,
  and a new doc under `docs/` is linked from the README (`check:links`).
- Before replacing one Angular construct with another, check the behaviour
  with a throwaway test when the docs leave it open.
- An e2e does not read, through the browser, the body of a response the
  server sent with `Cache-Control: no-store` (`response.json()` of a token
  endpoint's answer): on a CI runner Chromium had none to give, read late
  or read at once, and a laptop's always had it. Read the request that
  carries the value, or ask the server (`/oauth/issued` in the echo
  server).
- A claim test has no retry and 30 s. One that does as much as the two
  scans of `e2e/secrets-wire.spec.ts` (a vault, a send with a script,
  copies, downloads, a reload) calls `test.slow()`: the WebKit runner is
  several times slower than a laptop (#228).

## Pull requests

- One fix or slice per PR, branched from `main`. No stacked branches, no
  pushes to `main`.
- Add an entry under `## [Unreleased]` in `CHANGELOG.md`, written for a
  user: what changed and what was wrong before.
- Before merging your own PR, read its diff as a reviewer looking for a
  reason to reject it: regressions on plain-http origins, on existing stored
  data, on imported files, in the three browsers.
- PRs that change security posture, stored data or public claims wait for
  the maintainer unless they have said otherwise for the session.
- Stage files by name. `git add -A` has committed test screenshots here.
- A claim in a changelog entry or PR body is checked before it is written:
  run the command (`npm audit`, the test, the build) and quote its result.
- When one PR in a series merges, merge `main` into the open ones and rerun
  the suites before merging them (CI's, and locally the e2e specs the PR
  touches); `CHANGELOG.md` conflicts on every one.
