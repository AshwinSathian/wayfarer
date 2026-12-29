// The design capture runs in Playwright's Linux image, the other e2e jobs with the browsers the lock file's
// Playwright installs. An image of another version has no browsers for that Playwright ("Executable doesn't exist",
// every capture red after 1.64.1 became 1.66.1). Run: npm run test:scripts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("e2e.yml's Playwright image, and the design README's, are the version the lock file installs", () => {
  const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const installed = lock.packages["node_modules/@playwright/test"].version;
  for (const file of [".github/workflows/e2e.yml", "e2e/design/README.md"]) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const images = [...text.matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)/g)].map((match) => match[1]);
    assert.ok(images.length > 0, `${file} names a Playwright image`);
    for (const image of images) assert.equal(image, installed, file);
  }
});
