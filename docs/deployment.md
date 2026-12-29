# Deployment

Wayfarer is a static Angular build served by [Cloudflare Workers with static
assets](https://developers.cloudflare.com/workers/static-assets/). Configuration
lives in [`wrangler.jsonc`](../wrangler.jsonc).

**Production:** https://wayfarer.ashwinsathian.com/

## How it ships

Production ships today with `npm run deploy` ([below](#deploy-from-a-computer)),
from a computer logged in to Cloudflare with `wrangler login`. `deploy.yml`
needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets
([One-time setup](#one-time-setup-owner)), which the repository does not
have yet, and has not run without them.

**Build once, deploy what was tested.** Every push to `main` runs CI
(`.github/workflows/ci.yml`), which builds `dist/deploy` once and uploads it
as the `dist` artifact (kept 14 days). The browser tests are
`.github/workflows/e2e.yml` (Actions → **E2E** → *Run workflow*, or
`gh workflow run e2e.yml`), run by hand: they find the green CI run of the
commit they run on and test exactly its files, in Chromium, Firefox and
WebKit.

`.github/workflows/deploy.yml` (Actions → **Deploy** → *Run workflow*)
deploys a green CI run's artifact without rebuilding, and only when an
`e2e.yml` run of the same commit passed in all three engines (a run with
`engines` set to one browser is green too, and does not count):

1. checks that production answers and has a version to go back to;
2. `wrangler versions upload` (not live yet), tagged with the commit;
3. runs the `@smoke` tests against the version's preview URL in 3 browsers;
   if they fail, the workflow stops and **production is untouched**;
4. `wrangler versions deploy <id>@100%`;
5. runs `@smoke` against production; if they fail, `wrangler rollback` to
   the version before (see below) and opens a `prod-down` issue.

`ci_run_id` picks a specific CI run (default: the latest green run on
`main`). `drill_failing_smoke` makes step 3 fail on purpose, to prove that a
failing smoke leaves production alone (check `npx wrangler deployments
list`: the previous version is still active).

`.github/workflows/synthetic.yml` runs the same `@smoke` tests against
production every 6 hours in 3 browsers and opens (or comments on) a
`prod-down` issue when they fail; the next passing run closes it.

### One-time setup (owner)

1. Cloudflare dashboard → My Profile → API Tokens → *Create token* with the
   **Edit Cloudflare Workers** template, scoped to the account that owns the
   `wayfarer` Worker.
2. GitHub → Settings → Secrets and variables → Actions → add
   `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID`.
3. GitHub → Settings → Environments → create `production` (the deploy job
   uses it), without a required reviewer: the checks and the rollback guard
   a deploy, and nobody has to be there for it.

Two repository variables (Settings → Secrets and variables → Actions →
Variables) stage the rollout, because the Cloudflare changes are scheduled
last:

| Variable | Set to `true` when | Until then |
|---|---|---|
| `ZONE_HARDENED` | the zone changes in [`runbook.md`](runbook.md#cloudflare-zone) are done | deploy and synthetic skip the `no-edge-injection` test, with a warning; the zone still injects scripts, which the CSP blocks |
| `SYNTHETIC_ENABLED` | production runs a release CI built (by `deploy.yml` or `npm run deploy`) | the 6-hourly schedule does nothing; manual runs still work |

## Deploy from a computer

### Prerequisites (once)

- Node 24 (see `.nvmrc`; Angular 22 needs 22.22.3 or later, or 24.15 or later).
- `npx wrangler login`, then `npx wrangler whoami`. The login sees two
  accounts, and only one owns the `wayfarer` Worker: without
  `CLOUDFLARE_ACCOUNT_ID`, wrangler stops and asks which (or, with no
  terminal, fails). Export the ID of the account that owns the Worker in
  the shell you deploy from; it is not kept in this repository:

  ```bash
  export CLOUDFLARE_ACCOUNT_ID=<the account that owns the wayfarer Worker>
  ```

### Ship

From any checkout; what is in it doesn't matter:

```bash
npm run deploy              # origin/main
npm run deploy -- v1.x.y    # an older tag or commit on main
```

It takes more than ten minutes, so an agent starts it in the background.

[`scripts/deploy.sh`](../scripts/deploy.sh) takes the same steps as
`deploy.yml`, in a worktree of its own with its own install. It stops before it
uploads anything if the commit has no green CI run on `main` or no E2E run that
passed in all three engines. It downloads the files that CI built and E2E tested, uploads
them, runs `@smoke` on the preview URL, promotes the version and runs `@smoke`
on production. If that fails it rolls back and exits 1. Both ways
go back to the deployment just before this one, and only while this one is live:
after somebody else's deploy they say what is live and leave it.

CI's `dist` artifact is kept 14 days. For an older commit, run `ci.yml` again
(`gh run rerun`), then `e2e.yml`. The
deployed files are exactly what is in `dist/deploy`: the site at its root,
the app under `app/`, and `version.json`, the release they are (the
synthetic monitor runs that release's tests). `deploy.yml` adds one file
beside them, `ci-run.json`: the E2E run they passed (where the `@claim` tests
run), its commit and its date, which the claims page (`/docs/claims/`) shows on each claim's row.
Without it the claims page says it was not deployed from a CI run.

The preview runs on `workers.dev`, outside the `ashwinsathian.com` zone,
so zone features (Web Analytics, Bot Fight Mode) don't apply there. The
`no-edge-injection` test only means something on the custom domain.

### Roll back later

```bash
npx wrangler deployments list            # find the previous version ID
npx wrangler rollback <previous-version-id> --message "rollback: <reason>"
```

Rollback switches traffic to an earlier uploaded version immediately; it
doesn't rebuild. It can't undo anything stored in users' browsers. See
[`runbook.md`](runbook.md) for the service-worker and data caveats.

The site at `/` and the app at `/app/` are one deploy (`dist/deploy`), so
one rollback takes both back to that version; neither can be rolled back
alone. To check each after a rollback:

- **The site:** `curl -s https://wayfarer.ashwinsathian.com/version.json`
  names the version rolled back to, and `/` loads.
- **The app:** an open tab keeps the version its service worker holds
  until the app's banner says "A new version of Wayfarer is ready. Reload
  to use it." and the person reloads; Settings shows the version. A version from before the app moved to
  `/app/` needs the steps in [`runbook.md`](runbook.md), "After the deploy
  that moves the app to `/app/` (W1)".

## Headers & CSP

[`packages/site/public/_headers`](../packages/site/public/_headers), the
root of the deploy, is applied by Cloudflare to every response and defines
the Content-Security-Policies (the site's under `/*`; under `/app/*` the
site's is removed and the app's set), `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (this
host only, one year) and the `Cross-Origin-Opener-Policy` /
`Cross-Origin-Resource-Policy` pair. The app's CSP comes from
[`security/csp.json`](../security/csp.json) and the site's from
[`security/csp-site.json`](../security/csp-site.json): `npm run gen:csp`
writes both into that file and the app's into the `<meta>` tag in
`src/index.html`, and
`npm run check:csp` (in CI) fails if either file was edited by hand.
[`e2e/support/prod-server.mjs`](../e2e/support/prod-server.mjs) applies the
same file locally, so CI's e2e runs see production's headers.

## Zone settings

Zone-level features of `ashwinsathian.com` (Bot Fight Mode, Web Analytics,
Rocket Loader, Email Obfuscation, NEL) can inject scripts or headers into
this app. How they are turned off for this hostname, and how to verify it, is
in [`runbook.md`](runbook.md#cloudflare-zone).
