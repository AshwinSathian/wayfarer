---
paths:
  - "packages/site/**"
  - "scripts/{build-deploy,build-sw,site-screenshot,site-record,check-site-links,check-lighthouse,deployed-release}*.mjs"
  - "e2e/site*.spec.ts"
  - "e2e/support/prod-server.mjs"
  - "e2e/service-worker.spec.ts"
  - "src/sw.ts"
  - "public/**"
  - "packages/tokens/brand/**"
  - "wrangler.jsonc"
  - "angular.json"
  - "docs/**/*.md"
---

# The site and the app's address

- `npm run build` ends in `dist/deploy`: the site at the root, the app under
  `app/`. A test that reads a file of the app's build reads
  `dist/wayfarer/browser`.
- The app is at `/app/`. Every address it makes of its own files is relative to
  `document.baseURI`: do not write a path from `/` in the app. What must be at the
  origin's root (`_headers`, `security.txt`) is in `packages/site/public`.
- `prod-server.mjs` answers as Workers does (the 404 page, the 307 to a folder's
  slash, `_headers`): change it with `wrangler.jsonc`.
- The site has no island, no client router, no inline script, `style` or `on*`
  attribute: its CSP has no `'unsafe-inline'`. What a page does in the browser is a
  file in `public/` loaded with `<script is:inline src="/x.js">`. JSON-LD is the
  one inline script. No tool formats or lints `.astro` files: write them as
  Prettier would.
- The site's colours, faces and type are the app's tokens, and a brand file is
  written by `gen:tokens` and `gen:brand`: edit neither by hand.
- A sentence that says what Wayfarer does names its claims with
  `<Claims ids={[...]} />` (a post: `<!-- claims C-NNN -->`; a doc:
  `<!-- claim:C-NNN -->`). No page shows a claim's ID to a reader, and the one link
  to the claims page is the footer's (maintainer, 2026-11-05).
- The landing names no other product outside its comparison table, whose cells
  carry a source and a date.
- The pictures and clips are the real app's: run `npm run gen:shots` and
  `npm run gen:recordings` again when a screen they show changes.
- A doc links to another doc as a file (`auth.md#oauth`), as GitHub reads it; the
  build makes it the page. A new doc is linked from the README (`check:links`).
- Social images have no layout library: satori pinned an `fflate` that `npm audit`
  flags.
- The synthetic monitor runs the latest release's tests (`v*` tag), not `main`'s:
  production runs a release.
