---
paths:
  - "e2e/**"
  - "playwright.config.ts"
---

# Browser tests

- With `CI=1` the suite serves `dist/deploy` as it is, stale or not: build
  first. Without it, `ng serve` is used, which has none of
  production's headers and no `/app/oauth/callback`, so `oauth.spec.ts` needs `CI=1`.
- A test tagged `@claim` runs only in the `claims-*` projects, with no retry and
  30 s. One that does as much as `secrets-wire.spec.ts` calls `test.slow()`: CI's
  WebKit is several times slower than a laptop.
- One suite at a time on a machine: ports 4200, 4201 and 4300 are fixed. A run
  that was killed leaves its servers, and the next stops with "already used".
- CI's WebKit is Linux without a GPU. A failure macOS does not show reproduces in
  the Playwright image (`docker run` as in `e2e/design/README.md`).
- Look inside the dialog: with one open, `page.getByRole` still finds names in
  the inert page behind it. A closed `<dialog>` is hidden, so `toHaveCount(0)` is
  "closed". Wait for it before going on in the page: `fill` types into an inert
  field without an error.
- 1,280 by 720, Playwright's default, puts the response under the request. A test
  that needs them side by side sets 1,100 or 1,460 px.
- A test of a layout "from N px" uses N + 20: a media query in WebKit does not
  count a classic scrollbar.
- A test that needs a theme stores `wayfarer:theme` before the page loads, or
  calls `page.emulateMedia` after it: engines differ in the default.
- A tab is written 250 ms after its last change: wait for the write
  (`storedTabs` in `tabs.spec.ts`) before a reload. The open request's name is on
  the page twice: look in `getByRole("tree")`.
- Do not read the body of a `Cache-Control: no-store` response through the
  browser: on CI Chromium has none to give. Read the request that carries the
  value, or ask the echo server (`/oauth/issued`).
- `seedAndOpen` seeds the digests of a request's scripts too; an imported file
  gets the review. A test that runs a script asserts no
  `securitypolicyviolation` event.
- `openSettings(page, "Vault")` (`e2e/support/app.ts`) reaches a setting.
- For a change that could move pixels, compare before and after with a throwaway
  `toHaveScreenshot` spec at 390, 820 and 1,440 px in both themes, its baseline
  taken on `main`'s build. Do not commit it.
