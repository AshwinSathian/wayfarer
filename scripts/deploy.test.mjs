// scripts/deploy.sh with a gh, npx and git that only note how they were called: what stops a deploy before production,
// and what puts production back. Run: npm run test:scripts
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

const ENGINES = ["chromium", "firefox", "webkit"];

function deploy(
  t,
  { race = "nothing", engines = ENGINES, ci = '[{"databaseId":7}]', dirty = "", bad = "nothing", account = "acc" } = {},
) {
  const root = mkdtempSync(join(tmpdir(), "wayfarer-deploy-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "scripts"));
  mkdirSync(join(root, "bin"));
  for (const f of ["deploy.sh", "rollback-target.mjs"])
    copyFileSync(new URL(f, import.meta.url), join(root, "scripts", f));
  writeFileSync(join(root, "live"), "old\n");
  writeFileSync(join(root, "package.json"), '{"version":"3.6.2"}');
  const jobs = JSON.stringify({ jobs: engines.map((e) => ({ name: `E2E (${e})`, conclusion: "success" })) });
  const stub = `#!/bin/bash
echo "\${0##*/} $*" >> "${root}/calls"
call="\${0##*/} $* $BASE_URL"
[[ "$call" == curl* ]] && call=curl
# Where somebody else deploys, once.
if [[ "$call" == *${race}* ]] && ! grep -q theirs "${root}/live"; then echo theirs >> "${root}/live"; fi
[[ "$call" == *${bad}* ]] && exit 1
case "$call" in
  "git status"*) printf '%s' '${dirty}' ;;
  "git rev-parse"*) echo 0123456789abcdef ;;
  "gh run list --workflow ci.yml"*) echo '${ci}' ;;
  "gh run list --workflow e2e.yml"*) echo '[{"databaseId":8}]' ;;
  "gh run view 8 --json jobs"*) echo '${jobs}' ;;
  "gh run download"*) mkdir -p dist/deploy ;;
  "npx wrangler deployments status"*) echo '{"versions":[{"version_id":"old","percentage":100}]}' ;;
  "npx wrangler deployments list"*) awk '{ printf "%s{\\"created_on\\":\\"2026-12-29T00:00:%02dZ\\",\\"versions\\":[{\\"version_id\\":\\"%s\\",\\"percentage\\":100}]}", (NR > 1 ? "," : "["), NR, $1 } END { print "]" }' "${root}/live" ;;
  "npx wrangler versions deploy"*) echo new >> "${root}/live" ;;
  "npx wrangler versions upload"*) echo '{"type":"version-upload","version_id":"new","preview_url":"https://p.test"}' > "$WRANGLER_OUTPUT_FILE_PATH" ;;
esac
`;
  for (const name of ["git", "gh", "npx", "curl"]) {
    writeFileSync(join(root, "bin", name), stub);
    chmodSync(join(root, "bin", name), 0o755);
  }
  const PATH = [join(root, "bin"), dirname(process.execPath), "/usr/bin", "/bin"].join(delimiter);
  const env = { PATH, CLOUDFLARE_ACCOUNT_ID: account, DEPLOY_SETTLE: "0" };
  const run = spawnSync("bash", [join(root, "scripts/deploy.sh")], { env, encoding: "utf8" });
  let calls = [];
  try {
    calls = readFileSync(join(root, "calls"), "utf8").trim().split("\n");
  } catch {
    // Nothing was called.
  }
  return {
    ...run,
    changes: calls.filter((c) => /versions (upload|deploy)|rollback/.test(c)).map((c) => c.split(" --")[0]),
  };
}

test("it uploads, promotes that version and leaves it when both smokes pass", (t) => {
  const run = deploy(t);
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(run.changes, ["npx wrangler versions upload", "npx wrangler versions deploy new@100%"]);
});

test("nothing is uploaded from a changed checkout, or without a green CI run and E2E in three engines", (t) => {
  for (const [how, says] of [
    [{ dirty: " M x" }, /has changes/],
    [{ account: "" }, /CLOUDFLARE_ACCOUNT_ID/],
    [{ bad: "whoami" }, /wrangler login/],
    [{ ci: "[]" }, /no green CI run/],
    [{ engines: ["chromium"] }, /gh workflow run e2e.yml/],
    [{ bad: '"deployments status"' }, /./],
    [{ bad: "curl" }, /can't be reached/],
  ]) {
    const run = deploy(t, how);
    assert.equal(run.status, 1, JSON.stringify(how));
    assert.match(run.stderr, says);
    assert.deepEqual(run.changes, []);
  }
});

test("a preview that fails never reaches production", (t) => {
  const run = deploy(t, { bad: "https://p.test" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /production is untouched/);
  assert.deepEqual(run.changes, ["npx wrangler versions upload"]);
});

test("a production that fails goes back to the version before", (t) => {
  const run = deploy(t, { bad: "https://wayfarer.ashwinsathian.com" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /back on old/);
  assert.equal(run.changes.at(-1), "npx wrangler rollback old");
});

test("a deploy that landed after ours stays, and one that landed before ours is what we go back to", (t) => {
  const bad = "https://wayfarer.ashwinsathian.com";
  const after = deploy(t, { bad, race: bad });
  assert.equal(after.status, 1);
  assert.match(after.stderr, /live is theirs@100%/);
  assert.equal(after.changes.at(-1), "npx wrangler versions deploy new@100%");
  const during = deploy(t, { bad, race: "https://p.test" });
  assert.equal(during.changes.at(-1), "npx wrangler rollback theirs");
});
