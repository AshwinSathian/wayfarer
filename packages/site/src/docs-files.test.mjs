// Tests for docs-files.mjs. Run: npm run test:scripts
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { docFiles } from "./docs-files.mjs";

function folder(files) {
  const root = mkdtempSync(join(tmpdir(), "docs-files-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

test("a doc git ignores is not a page; every other doc is, tracked or not", (t) => {
  const root = folder({
    "docs/auth.md": "# Auth",
    "docs/benchmark/rivals.md": "# Rivals",
    "docs/new.md": "# Not yet added",
    "docs/design/audit.md": "# Private",
    "docs/notes.txt": "not Markdown",
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q", root]);
  writeFileSync(join(root, ".git/info/exclude"), "/docs/design/\n");
  execFileSync("git", ["-C", root, "add", "docs/auth.md", "docs/benchmark/rivals.md"]);
  assert.deepEqual(docFiles(root).sort(), ["auth", "benchmark/rivals", "new"]);
});

test("outside a repository every doc is a page", (t) => {
  const root = folder({ "docs/auth.md": "# Auth", "docs/design/audit.md": "# Kept" });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  t.mock.method(console, "warn", () => {});
  assert.deepEqual(docFiles(root).sort(), ["auth", "design/audit"]);
});
