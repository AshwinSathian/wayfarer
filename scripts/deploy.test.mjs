// scripts/deploy.sh with a real git, and a gh, npm, npx and curl that only note how they were called: which commit
// ships, what stops a deploy before production, and what puts production back. Run: npm run test:scripts
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

const ENGINES = ["chromium", "firefox", "webkit"];

function deploy(
  t,
  {
    race = "nothing",
    stop = "nothing",
    engines = ENGINES,
    ci = '[{"databaseId":7}]',
    bad = "nothing",
    account = "acc",
    args = [],
  } = {},
) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "wayfarer-deploy-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const [origin, here] = [join(root, "origin"), join(root, "here")];
  mkdirSync(join(origin, "scripts"), { recursive: true });
  mkdirSync(join(root, "bin"));
  // A git hook sets GIT_DIR, which would send these to the real repository.
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  const git = (cwd, ...a) => {
    const id = ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false"];
    const r = spawnSync("git", [...id, ...a], { cwd, env: clean, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  // v1 is from before this script. The checkout is behind main, on another branch and dirty.
  writeFileSync(join(origin, "package.json"), '{"version":"1.0.0"}');
  writeFileSync(join(origin, ".gitignore"), "dist\n");
  git(origin, "init", "-q", "-b", "main");
  git(origin, "add", ".");
  git(origin, "commit", "-qm", "one");
  git(origin, "tag", "v1");
  git(root, "clone", "-q", origin, here);
  git(here, "switch", "-qc", "other");
  git(here, "commit", "-qm", "not on main", "--allow-empty");
  for (const f of ["deploy.sh", "rollback-target.mjs"])
    copyFileSync(new URL(f, import.meta.url), join(origin, "scripts", f));
  writeFileSync(join(origin, "package.json"), '{"version":"3.6.2"}');
  git(origin, "add", ".");
  git(origin, "commit", "-qm", "two");
  mkdirSync(join(here, "scripts"));
  copyFileSync(join(origin, "scripts/deploy.sh"), join(here, "scripts/deploy.sh"));
  const names = { [git(origin, "rev-parse", "main")]: "main", [git(origin, "rev-parse", "v1")]: "v1" };
  writeFileSync(join(root, "live"), "old\n");
  const jobs = JSON.stringify({ jobs: engines.map((e) => ({ name: `E2E (${e})`, conclusion: "success" })) });
  const stub = `#!/bin/bash
echo "\${0##*/} $*" >> "${root}/calls"
echo "$(git rev-parse HEAD) $PWD" >> "${root}/where"
call="\${0##*/} $* $BASE_URL"
[[ "$call" == curl* ]] && call=curl
# Where somebody else deploys, once.
if [[ "$call" == *${race}* ]] && ! grep -q theirs "${root}/live"; then echo theirs >> "${root}/live"; fi
if [[ "$call" == *${stop}* ]]; then
  ps -axww -o pid=,args= | awk '/--in-worktree/ && index($0, " " ENVIRON["PWD"] " ") { print $1 }' | xargs kill -TERM
fi
[[ "$call" == *${bad}* ]] && exit 1
case "$call" in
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
  for (const name of ["gh", "npm", "npx", "curl"]) {
    writeFileSync(join(root, "bin", name), stub);
    chmodSync(join(root, "bin", name), 0o755);
  }
  const PATH = [join(root, "bin"), dirname(process.execPath), "/usr/bin", "/bin"].join(delimiter);
  const env = { PATH, CLOUDFLARE_ACCOUNT_ID: account, DEPLOY_SETTLE: "0" };
  const run = spawnSync("bash", [join(here, "scripts/deploy.sh"), ...args], { env, encoding: "utf8" });
  assert.equal(git(here, "worktree", "list").split("\n").length, 1);
  const lines = (f) => (existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8").trim().split("\n") : []);
  const calls = lines("calls");
  const where = lines("where").map((w) => w.split(" "));
  for (const [, dir] of where) {
    assert.ok(dir.endsWith("/tree") && !dir.startsWith(root), `outside the worktree: ${dir}`);
    assert.ok(!existsSync(dirname(dir)), `left behind: ${dirname(dir)}`);
  }
  const ships = [...new Set(where.map(([sha]) => names[sha]))].join();
  return {
    ...run,
    ships,
    changes: calls.filter((c) => /versions (upload|deploy)|rollback/.test(c)).map((c) => c.split(" --")[0]),
  };
}

test("it uploads, promotes that version and leaves it when both smokes pass", (t) => {
  const run = deploy(t);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.ships, "main");
  assert.deepEqual(run.changes, ["npx wrangler versions upload", "npx wrangler versions deploy new@100%"]);
});

test("an older commit ships only by name, with main's steps, and only when it is on main", (t) => {
  const run = deploy(t, { args: ["v1"] });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.ships, "v1");
  assert.match(run.stderr, /v1\.0\.0 \(new\) goes live/);
  for (const [args, says] of [
    [["other"], /not on main/],
    [["v9"], /no such tag/],
    [["--help"], /no such tag/],
    [["v1", "x"], /usage/],
    [["--in-worktree", "x", "y"], /npm run deploy/],
  ]) {
    const no = deploy(t, { args });
    assert.equal(no.status, 1);
    assert.match(no.stderr, says);
    assert.deepEqual(no.changes, []);
  }
});

test("a signal after the promotion doesn't stop the smoke or the way back", (t) => {
  const stop = '"versions deploy"';
  const good = deploy(t, { stop });
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /is live and passed @smoke/);
  const run = deploy(t, { stop, bad: "https://wayfarer.ashwinsathian.com" });
  assert.equal(run.changes.at(-1), "npx wrangler rollback old");
  const early = deploy(t, { stop: "whoami" });
  assert.equal(early.status, 130);
  assert.deepEqual(early.changes, []);
});

test("nothing is uploaded without a green CI run and E2E in three engines", (t) => {
  for (const [how, says] of [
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
