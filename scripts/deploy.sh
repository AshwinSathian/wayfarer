#!/usr/bin/env bash
# Ships the commit that is checked out, from a computer logged in to Cloudflare. The same steps as
# .github/workflows/deploy.yml, for while the repository has no Cloudflare token:
#
#   the dist/ of a green CI run on main, which E2E passed in all three engines -> upload, not live
#   -> @smoke on its preview -> 100% -> @smoke on production -> back to the version before if that fails
#
# It never builds. Usage: npm run deploy, from a clean checkout after npm ci (docs/deployment.md).
set -euo pipefail
cd "$(dirname "$0")/.."
PROD_URL=https://wayfarer.ashwinsathian.com
fail() { echo "deploy: $*" >&2; exit 1; }
# One value out of JSON on stdin: `r` is the parsed input.
pick() { node -e 'const r = JSON.parse(require("node:fs").readFileSync(0, "utf8")); console.log(eval(process.argv[1]) ?? "")' "$1"; }

[[ -z "$(git status --porcelain)" ]] || fail "the checkout has changes: deploy from a clean one"
[[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]] || fail "set CLOUDFLARE_ACCOUNT_ID to the account that owns the wayfarer Worker (npx wrangler whoami lists them)"
npx wrangler whoami >/dev/null || fail "not logged in to Cloudflare: npx wrangler login"
sha=$(git rev-parse HEAD)
version=$(pick r.version <package.json)

ci=$(gh run list --workflow ci.yml --branch main --event push --commit "$sha" --status success --limit 1 --json databaseId | pick 'r[0]?.databaseId')
[[ -n "$ci" ]] || fail "no green CI run of $sha on main"
e2e=
for id in $(gh run list --workflow e2e.yml --commit "$sha" --status success --limit 20 --json databaseId | pick 'r.map((x) => x.databaseId).join(" ")'); do
  n=$(gh run view "$id" --json jobs | pick 'r.jobs.filter((j) => /^E2E \((chromium|firefox|webkit)\)$/.test(j.name) && j.conclusion === "success").length')
  if [[ "$n" == 3 ]]; then e2e=$id; break; fi
done
[[ -n "$e2e" ]] || fail "no E2E run of $sha passed in all three engines: gh workflow run e2e.yml, then run this again when it is green"

rm -rf dist
gh run download "$ci" -n dist -D dist
gh run view "$e2e" --json databaseId,headSha,createdAt --jq '{run: .databaseId, commit: .headSha, date: .createdAt}' >dist/deploy/ci-run.json
npx playwright install chromium firefox webkit

[[ -n "$(npx wrangler deployments status --json | pick 'r.versions?.[0]?.version_id')" ]] || fail "wrangler names no live version, so there is nothing to go back to"
# Any answer will do. Without one the smoke would fail for the network's sake, and take a good version down.
curl -sS -o /dev/null --max-time 20 --retry 2 "$PROD_URL" || fail "$PROD_URL can't be reached from here, so nothing was uploaded"

out=$(mktemp)
trap 'rm -f "$out"' EXIT
WRANGLER_OUTPUT_FILE_PATH=$out npx wrangler versions upload --tag "${sha:0:12}" --message "v$version ${sha:0:12} (CI run $ci)"
read -r id preview < <(node -e '
  const lines = require("node:fs").readFileSync(process.argv[1], "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const up = lines.find((l) => l.type === "version-upload");
  console.log(up?.version_id ?? "", up?.preview_url ?? "");' "$out") || true
[[ -n "$id" && -n "$preview" ]] || fail "the upload named no version or no preview; production is untouched"

BASE_URL=$preview EXPECTED_VERSION=$version npx playwright test --grep @smoke || fail "the preview $preview failed @smoke; production is untouched"

smoke_production() {
  sleep "${DEPLOY_SETTLE:-30}" # every edge location needs a moment
  # The zone still injects scripts until docs/runbook.md's changes are made, and then the variable is set.
  if [[ "$(gh variable get ZONE_HARDENED 2>/dev/null || true)" == true ]]; then
    BASE_URL=$PROD_URL EXPECTED_VERSION=$version npx playwright test --grep @smoke --retries=2
  else
    BASE_URL=$PROD_URL EXPECTED_VERSION=$version npx playwright test --grep @smoke --grep-invert no-edge-injection --retries=2
  fi
}
if npx wrangler versions deploy "$id@100%" --yes --message "promote v$version" && smoke_production; then
  echo "deploy: v$version ($id) is live and passed @smoke"
  exit 0
fi
before=$(npx wrangler deployments list --json | node scripts/rollback-target.mjs "$id") ||
  fail "v$version ($id) failed, and nothing was rolled back, because it is not what is live (above)"
npx wrangler rollback "$before" --yes --message "production smoke of v$version failed" ||
  fail "production failed and so did the rollback: npx wrangler rollback $before"
fail "production failed @smoke, so it is back on $before"
