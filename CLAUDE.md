# Wayfarer: rules for agents

Wayfarer is a local-first API client: a zoneless Angular app over IndexedDB, no
backend. Code style for people is in `CONTRIBUTING.md`; it holds for agents too
and is not repeated here. The plans, audits and design research are kept outside
the repository, so an ID in a comment (`D6`, `U-066`, `F74`) has nothing more to
find here. `C-NNN` is a claim: a row of `docs/claims.md` with a test.

Rules for one area are in `.claude/rules/` and load when a file of that area is
read. Before planning work in an area whose files you have not opened, read its
rule file:

- `core.md`: how a request is sent, transports, routes, cookies, sockets
- `composer.md`: tabs, a send's own tab, collection runs, the route strip
- `response.md`: the response pane, history, the diff, failures
- `scripts.md`: the QuickJS sandbox, `pm`, script trust
- `security.md`: CSP, showing a response, the vault, the redactor
- `auth.md`, `bridge.md`, `storage.md`, `import-export.md` (sharing included)
- `ui.md` ("The platform", "Angular Aria"), `styling.md` ("Styling and layout"),
  `shell.md` (toolbar, palette, keys, Settings), `monaco.md`, `graphql.md`
- `site.md`: the site, the deploy folder, the service worker
- `e2e.md`: running Playwright, and what makes a test here flaky

## Commands

```bash
npm run lint && npm run format:check
npm run test:ci                                          # app unit tests, headless Chromium, coverage gate
npx ng test --watch=false --include=src/app/ui/menu.spec.ts    # one app spec
npm -w packages/core run typecheck                       # core compiles without the DOM types
npm -w packages/core test                                # core tests, lines >= 90%
(cd packages/core && npx vitest run src/auth/sigv4.spec.ts)    # one core spec, no coverage gate
npm run bridge:test && npm run cli:test
npm run test:scripts                                     # scripts/, tokens, site and e2e/support
npm run build                                            # the app, its service worker and the site, into dist/deploy
CI=1 npx playwright test e2e/tabs.spec.ts --project=chromium --project=claims-chromium   # after a build
npx knip                                                 # no unused files, exports or dependencies
```

Generated files are written by a script and checked in CI; never edit them:
`gen:csp`, `gen:tokens`, `gen:brand`, `gen:compat`, `gen:readme` (each but
`gen:brand` has a `check:` twin). `check:claims` and `check:links` read the docs.

Before a PR: lint, unit tests, build and the Chromium e2e. No PR runs the
browser tests: `e2e.yml` is run by hand (maintainer, 2026-10-26), so your local
run is the only one a PR gets. For CSS, layout, a template, a transport or the
service worker, run the affected specs in all three engines.

Merge your own PR when its required checks are green and a review of its diff has
no open finding: `gh pr merge --merge`, never `--admin`. A session ends when its
PRs are merged and `gh workflow run e2e.yml` on `main` is green (35 minutes).
Start it once `ci.yml` is green for that commit, since it tests that run's build.
Fix what is red in a new PR.

Merging deploys nothing. To ship, after that green `e2e.yml` run, set
`CLOUDFLARE_ACCOUNT_ID` and run `npm run deploy` in the background (it outlasts a
ten-minute limit). It ships origin/main from any checkout, refuses a commit without both runs, tests the preview before production, and rolls
back if production fails its smoke. No step waits for the maintainer.
`deploy.yml` does the same once the repository has a Cloudflare token
(`docs/deployment.md`).

Run `npm ci` after switching to a branch whose `package.json` differs, and in
every new worktree: it also writes `packages/core/src/scripting/vm-libs`, and
`node_modules` from elsewhere fails the build in ways that look like code errors.

## Invariants

These can be broken from any file.

- Only the user's own act sends a request, and only to the host they chose
  (C-001). In the app, what goes to that host leaves through `TransportRouter`,
  or `SocketClient` for a WebSocket.
- A `{{$secret.*}}` reference never reaches the network, in any encoding
  (C-007). A new place a value can go on the wire is checked by
  `containsSecretPlaceholder`.
- A vault secret's plaintext is in the vault (encrypted), in memory and on the
  wire, nowhere else. Whatever is stored, exported, copied or put in a prompt
  goes through `Redactor` first, and a new such place is added to the scan in
  `e2e/secrets-wire.spec.ts`. A new way to put a credential into a request adds
  it to `BuiltRequest.secrets` or `.credentials`, which the redactor looks for.
- What a server sent is never a template: resolving it would let a server name
  `{{token}}` or a vault secret and be sent its value.
- A response is shown, never run: no `innerHTML`, `srcdoc`, `DOMParser` or
  `bypassSecurityTrust*`. No `eval`, no `new Function`, no third-party origin.
- A script runs only when `ScriptTrust.check` allows it, and what imports,
  restores or syncs requests stores them unapproved.
- A file's content reaches the stores only through `ImportPipeline`. A workspace
  restore, which replaces everything, is the one exception.
- Records keyed by user text (variables, headers, body keys) are read with
  `Object.hasOwn` and built with `Object.fromEntries`: `obj[key]` finds
  `constructor`, and `obj["__proto__"] = x` sets a prototype.
- The address is text and may hold `{{variables}}`: do not round-trip it through
  `URL`, which lower-cases and encodes them.
- Ask the maintainer before changing an IndexedDB store or index (`storage.md`).
- Words a user reads are in `packages/core/src/strings.ts`; `glossary.test.mjs`
  bans some, each allowed only on the paths its `BANNED` entry lists.
- Ids come from `newId()` (`@wayfarer/core`), never `Math.random` or a bare
  `crypto.randomUUID`, which a plain-http origin does not have.

## Code

- No type suffix in a file or class name: `collections-store.ts` and
  `CollectionsStore`, not `.service.ts`. `CHANGELOG.md` keeps the names from
  before the October 2026 rename; do not rewrite history.
- Do not reorganise the top-level folders of `src/app`.
- A template listener that evaluates to `false` (`(keydown)="a && b()"`)
  prevents the event's default; it stopped Escape and Tab on the tabs. Call a
  method that returns nothing.
- Prettier puts an `@if` or `@for` on lines of its own, and the whitespace is
  rendered. Punctuation that must touch a block's last output goes inside the
  block (`{{ $last ? ":" : ", " }}`). An `eslint-disable-line` on a line it may
  break goes above as `eslint-disable-next-line`.
- There is one version of Wayfarer and one shape of its data (maintainer,
  2026-10-19): one path per feature, no shims for an older one, no fallback for
  an environment the app cannot run in.
- `npm audit` stays at 0. Fix the dependency or its override, without
  `npm audit fix --force`. The one way past it is `ALLOWED` in
  `scripts/check-audit.mjs`, by the maintainer's word; remove an entry when a
  fix ships.
- The size budgets (`angular.json`, `bundle:report` in `package.json`) are the
  measured baseline times 1.10. A change that moves the baseline resets them in
  the same PR and says why in the changelog.
- Read what an upgrade tool writes line by line: Tailwind's turned preflight on,
  changed the cascade and rewrote words in test titles.

## Tests and pull requests

- A bug fix starts with a test that fails for the reason reported.
- A change to a documented claim updates `docs/claims.md` and its
  `@claim:C-NNN` test in the same PR, then `npm run gen:readme`.
- A change to `resolver.ts`, `redactor.ts` or `vault-crypto.ts` keeps the
  mutation score at 85%: `npm -w packages/core run mutation` (3 minutes).
- Check a construct's behaviour with a throwaway test when the docs leave it open.
- One fix or slice per PR, branched from `main`. No stacked branches, no pushes
  to `main`.
- Each PR adds an entry under `## [Unreleased]` in `CHANGELOG.md`, written for a
  user: what changed and what was wrong before. Entries conflict: when one PR of
  a series merges, merge `main` into the others and rerun their suites.
- Before merging your own PR, read its diff looking for a reason to reject it:
  plain-http origins, stored data, imported files, the three browsers.
- A PR that changes security posture, stored data or public claims gets a second
  review before it merges, by an agent that did not write it and is given the diff
  without your conclusion. Say in the PR what it found.
- Stage files by name: `git add -A` has committed test screenshots here.
- Run the command behind a claim in a changelog entry or PR body and quote it.
- Close a Dependabot PR that a hand-made update supersedes, with the reason.
