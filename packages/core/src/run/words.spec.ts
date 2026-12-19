import { describe, expect, it } from "vitest";
import { runCounts, runEnding, runMark, sharedErrorHeading, sharedErrors } from "./words";

const result = (error?: string, tests: boolean[] = []) => ({
  id: "r",
  name: "R",
  iteration: 0,
  ...(error !== undefined && { error }),
  tests: tests.map((passed, i) => ({ name: `t${i}`, passed })),
});

describe("what a run says (D4.9)", () => {
  it("says how it ended", () => {
    expect(runEnding({ ended: "completed" })).toBe("The run is complete.");
    expect(runEnding({ ended: "cancelled" })).toBe("You stopped the run.");
    expect(runEnding({ ended: "failed" })).toBe("The run stopped at the first failure.");
    expect(runEnding({ ended: "ended", reason: "setNextRequest named no request." })).toBe(
      "The run was stopped. setNextRequest named no request.",
    );
  });

  it("counts results, failures and tests, each noun agreeing with its count", () => {
    expect(runCounts({ iterations: 1, results: [result(undefined, [true, false]), result("gone")] })).toBe(
      "2 results in 1 iteration; 2 failed; 1 of 2 tests passed.",
    );
    expect(runCounts({ iterations: 2, results: [result(undefined, [true])] })).toBe(
      "1 result in 2 iterations; 0 failed; 1 of 1 tests passed.",
    );
  });

  it("marks a result passed only for its tests: a 503 with no test is neither passed nor failed", () => {
    const unavailable = { ...result(), status: 503 };
    const tested = { ...result(undefined, [true]), status: 503 };
    expect(runMark(unavailable)).toBe("untested");
    expect(runMark(tested)).toBe("passed");
    expect(runMark(result(undefined, [true, false]))).toBe("failed");
    expect(runMark(result("gone"))).toBe("failed");
    expect(runMark({ ...result(), skipped: true })).toBe("skipped");
  });

  it("does not count a pm.test.skip test as passed", () => {
    const skippedTest = { name: "later", passed: true, skipped: true as const };
    const onlySkipped = { ...result(), tests: [skippedTest] };
    expect(runMark(onlySkipped)).toBe("untested");
    expect(runMark({ ...result(undefined, [true]), tests: [{ name: "now", passed: true }, skippedTest] })).toBe(
      "passed",
    );
    expect(
      runCounts({
        iterations: 1,
        results: [{ ...result(undefined, [true]), tests: [{ name: "now", passed: true }, skippedTest] }],
      }),
    ).toBe("1 result in 1 iteration; 0 failed; 1 of 2 tests passed; 1 skipped.");
  });

  it("says an error that two or more results share once, the most frequent first", () => {
    expect(sharedErrors([result("a"), result("b"), result("b"), result("a"), result("b"), result("c")])).toEqual([
      { error: "b", count: 3 },
      { error: "a", count: 2 },
    ]);
    expect(sharedErrors([result("a"), result()])).toEqual([]);
    expect(sharedErrorHeading(3)).toBe("3 requests failed with the same error.");
  });
});
