import { describe, expect, it } from "vitest";
import { junitXml, runReportHtml, runReportJson } from "./report";
import type { RunReport } from "./runner";

const report: RunReport = {
  iterations: 1,
  ended: "completed",
  results: [
    {
      id: "1",
      name: "Fine",
      iteration: 0,
      status: 200,
      statusText: "OK",
      durationMs: 12,
      tests: [{ name: "is 200", passed: true }],
    },
    { id: "2", name: '<img src=x onerror="alert(1)">', iteration: 0, error: "Refused <b>", tests: [] },
    {
      id: "3",
      name: "Gone",
      iteration: 0,
      error: "Refused <b>",
      tests: [{ name: "has a body", passed: false, error: "no body" }],
    },
  ],
};

describe("runReportHtml (D4.9)", () => {
  const page = runReportHtml(report, { name: "Shop & co", startedAt: "2026-11-03T10:00:00.000Z" });

  it("says what the run view says: the ending, the counts and a shared error once", () => {
    expect(page).toContain("<title>Run Shop &amp; co</title>");
    expect(page).toContain("The run is complete. 3 results in 1 iteration; 2 failed; 1 of 2 tests passed.");
    expect(page).toContain("<b>2 requests failed with the same error.</b> Refused &lt;b&gt;");
    expect(page.match(/Same error as above/g)).toHaveLength(2);
    expect(page).toContain('<p class="problem">has a body: no body</p>');
    expect(page).toContain("<td>200 OK</td>");
    expect(page).toContain("<td>No response</td>");
  });

  it("holds no script and nothing it does not escape: a name or an error is text", () => {
    expect(page).not.toMatch(/<script|<img|onerror="/i);
    expect(page).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(page).toContain(`content="default-src 'none'; style-src 'unsafe-inline'"`);
  });
});

describe("a pm.test.skip test in the reports", () => {
  const skipped: RunReport = {
    iterations: 1,
    ended: "completed",
    results: [
      {
        id: "1",
        name: "Later",
        iteration: 0,
        status: 200,
        tests: [
          { name: "now", passed: true },
          { name: "later", passed: true, skipped: true },
        ],
      },
    ],
  };
  const info = { name: "Shop", startedAt: "2026-11-03T10:00:00.000Z" };

  it("is a skipped case in JUnit, not a passed one", () => {
    const xml = junitXml(skipped, info);
    expect(xml).toContain('<testcase name="later" classname="Later">\n      <skipped message="pm.test.skip"/>');
    expect(xml).toContain('tests="2" failures="0" errors="0" skipped="1"');
  });

  it("is not counted as passed in the HTML and JSON reports", () => {
    expect(runReportHtml(skipped, info)).toContain("1 of 2 passed");
    expect(runReportJson(skipped, info)["totals"]).toMatchObject({ tests: 2, failedTests: 0, skippedTests: 1 });
  });
});
