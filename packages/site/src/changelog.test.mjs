// Tests for changelog.mjs (W2.4 of PLAN-design.md). Run: npm run test:scripts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INTERNAL_ID, changelogOf } from "./changelog.mjs";

test("one entry a version, without the file's head, Unreleased named for a reader", () => {
  const file = [
    "# Changelog",
    "",
    "All notable changes to this project will be documented in this file.",
    "",
    "## [Unreleased]",
    "",
    "### Added",
    "",
    "- A thing.",
    "",
    "## [2.6.0] - 2026-10-19",
    "",
    "The website, and the app at `/app/`. More words.",
    "",
    "### Added",
    "",
    '- **Renamed from "API Sandbox" to "Wayfarer."** Same app.',
  ].join("\n");
  const versions = changelogOf(file);
  assert.deepEqual(
    versions.map(({ id, title, date, summary }) => ({ id, title, date, summary })),
    [
      { id: "unreleased", title: "Coming in the next release", date: null, summary: null },
      { id: "260---2026-10-19", title: "2.6.0", date: "2026-10-19", summary: "The website, and the app at /app/." },
    ],
  );
  assert.match(versions[0].html, /^<h3 id="added">Added<\/h3>/);
  // The second "Added" is the page's second: its id is unique over the page, as GitHub's is.
  assert.match(versions[1].html, /<h3 id="added-1">/);
  for (const { html } of versions) assert.doesNotMatch(html, /<h2|notable changes/);
});

// D5-d: on the day of a release, [Unreleased] has nothing in it yet; the page then has no "Coming in the next
// release" with nothing under it.
test("an empty Unreleased is left out", () => {
  const versions = changelogOf("# Changelog\n\n## [Unreleased]\n\n## [3.0.0] - 2026-11-05\n\nThe redesign.\n");
  assert.deepEqual(
    versions.map((v) => v.title),
    ["3.0.0"],
  );
});

test("the repository's changelog gives every version, newest first", () => {
  const file = readFileSync(new URL("../../../CHANGELOG.md", import.meta.url), "utf8");
  const versions = changelogOf(file);
  const empty = /^## \[Unreleased\]\n\n## /m.test(file) ? 1 : 0;
  assert.equal(versions.length, (file.match(/^## \[/gm)?.length ?? 0) - empty);
  assert.ok(versions.some((v) => v.title === "2.0.0" && v.date === "2026-10-10" && v.summary));
  for (const v of versions) assert.ok(v.id && v.html, v.title);
});

// Loupe: the page showed the IDs the file uses for its history (a finding's, a claim's, a plan step's). The page leaves
// out a parenthesis of IDs and keeps a pull request's number in it; the file keeps them all.
test("a parenthesis of IDs is left out of the page, and a pull request's number in it is kept", () => {
  const file = [
    "## [1.0.0] - 2026-11-01",
    "",
    "### Fixed",
    "",
    "- A script looked the same as an empty one. (U-170)",
    "- Shown as words (C-069, C-071), and the link opens (T1.1, T1.2).",
    "- The token is no longer kept as plain text (F83, #266).",
    "- **OAuth 2.0 (P4.7, half of [#85](https://github.com/x/y/pull/85)).** Sign-in (P4.6 b).",
    "- Findings closed (U-079 and U-121 to U-123, fixed in #442); NG0956 is from Angular (NG0956).",
    '- Claim IDs ("C-001") are gone; a key (⌥ on a Mac) stays.',
  ].join("\n");
  const [version] = changelogOf(file);
  const text = version.html.replace(/<[^>]*>/g, "");
  assert.match(text, /looked the same as an empty one\.\n/);
  assert.match(text, /Shown as words, and the link opens\./);
  assert.match(text, /plain text \(#266\)\./);
  assert.match(text, /OAuth 2\.0 \(half of #85\)\. Sign-in\./);
  assert.match(text, /Findings closed \(fixed in #442\); NG0956 is from Angular \(NG0956\)\./);
  assert.match(text, /Claim IDs are gone; a key \(⌥ on a Mac\) stays\./);
});

test("the repository's changelog page shows no internal ID", () => {
  const file = readFileSync(new URL("../../../CHANGELOG.md", import.meta.url), "utf8");
  for (const { title, html } of changelogOf(file)) {
    const text = html.replace(/<a [^>]*>/g, "").replace(/<[^>]*>/g, "");
    assert.doesNotMatch(text, INTERNAL_ID, title);
  }
});
