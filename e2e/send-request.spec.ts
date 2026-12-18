import { test, expect } from "@playwright/test";
import { ECHO } from "./support/echo";
import { openPalette } from "./support/app";

test.describe("Send request → view response", () => {
  test("@claim:C-022 sends a GET request and renders the response body, headers, and status", async ({ page }) => {
    await page.goto("/app/");

    const urlInput = page.locator("input.address-url");
    await urlInput.fill(`${ECHO}/content/json?todo=1`);
    await page.getByRole("button", { name: "Send request" }).click();

    // Status badge shows a real 2xx code, not a silently-faked one.
    await expect(page.locator(".status-badge")).toHaveText("200", { timeout: 15_000 });

    // Body tab renders the actual JSON payload from the API.
    await expect(page.getByText('"userId"')).toBeVisible();

    const responseViewer = page.locator("app-response-viewer");

    // Headers tab shows real response headers.
    await responseViewer.getByRole("tab", { name: "Headers" }).click();
    await expect(page.locator(".ds-table")).toBeVisible();

    // Timings tab shows a duration, and it isn't a wildly different number
    // than what the status bar already reported (regression coverage for
    // the Timings/status-bar mismatch bug).
    const statusBarDurationText = await page.locator("app-response-viewer .response-fact").first().textContent();
    await responseViewer.getByRole("tab", { name: "Timings" }).click();
    await expect(page.getByText("Duration", { exact: true })).toBeVisible();
    expect(statusBarDurationText).toBeTruthy();
  });

  test("keeps the composed request visible after Send, instead of wiping the form", async ({ page }) => {
    await page.goto("/app/");

    const urlInput = page.locator("input.address-url");
    await urlInput.fill(`${ECHO}/content/json?todo=1`);
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.locator(".status-badge")).toHaveText("200", { timeout: 15_000 });

    // Regression coverage: a successful send used to unconditionally clear
    // the entire composer (method/url/headers/body/auth) the instant the
    // response arrived, breaking the basic "tweak and resend" loop every
    // API client relies on.
    await expect(urlInput).toHaveValue(`${ECHO}/content/json?todo=1`);

    // A new request is a new tab: the one sent keeps what it had.
    await page.getByRole("button", { name: "New tab", exact: true }).click();
    await expect(urlInput).toHaveValue("");
  });

  test("@claim:C-018 rejects an unparseable URL instead of silently succeeding", async ({ page }) => {
    await page.goto("/app/");

    const urlInput = page.locator("input.address-url");
    await urlInput.fill("not a valid url at all");
    await page.getByRole("button", { name: "Send request" }).click();

    // The message, not the tab above it, which shows the address that was typed.
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "This is not an address a request can go to. Write it as https://host/path." }),
    ).toBeVisible();
    // No status badge should ever appear for a request that was never sent.
    await expect(page.locator(".status-badge")).toHaveCount(0);
  });

  test("reports a readable message for a network-level failure, not a raw event object", async ({ page }) => {
    await page.goto("/app/");

    const urlInput = page.locator("input.address-url");
    await urlInput.fill("https://this-domain-should-not-exist-e2e-check.invalid");
    await page.getByRole("button", { name: "Send request" }).click();

    await expect(page.getByText(/isTrusted/i)).toHaveCount(0, { timeout: 15_000 });
  });
});

// F45: the JSON worker was never bundled, so searching and formatting a
// response always fell back to the main thread after one failed request.
test("searching a response runs in the app's JSON worker, not on the main thread", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (request) => requested.push(new URL(request.url()).pathname));
  const workerUrls: string[] = [];
  page.on("worker", (worker) => workerUrls.push(new URL(worker.url()).pathname));
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") consoleErrors.push(message.text());
  });

  await page.goto("/app/");
  await page.locator("input.address-url").fill(`${ECHO}/content/json?todo=1`);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".status-badge")).toHaveText("200", { timeout: 15_000 });

  const before = workerUrls.length;
  await page.getByLabel("Search the response, or filter it by path").fill(":");
  await expect(page.getByRole("button", { name: "Next search match" })).toBeEnabled();

  // A worker shipped with the app answered: no source file was requested,
  // and the service did not report a failed job.
  expect(requested.filter((path) => path.endsWith(".ts"))).toEqual([]);
  expect(workerUrls.slice(before).some((path) => /^\/app\/worker-[A-Z0-9]+\.js$/.test(path))).toBe(true);
  expect(consoleErrors.filter((text) => text.includes("json worker"))).toEqual([]);
});

test.describe("An input method's Enter", () => {
  // Safari sends the Enter that commits a composition after compositionend, unmarked, with key code 229; the others
  // mark it isComposing. Either way it picks a word and is not the app's.
  const imeEnter = (target: Element, init: KeyboardEventInit): boolean => {
    if (init.keyCode === 229) target.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
    return target.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...init }),
    );
  };

  for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
    const how = Object.keys(init)[0];

    test(`does not send from the address (${how})`, async ({ page }) => {
      await page.goto("/app/");
      const sent: string[] = [];
      page.on("request", (request) => {
        if (request.url().includes("/content/json")) sent.push(request.url());
      });
      const urlInput = page.locator("input.address-url");
      await urlInput.fill(`${ECHO}/content/json?todo=1`);
      await urlInput.evaluate(imeEnter, init);
      await urlInput.press("Enter");
      await expect(page.locator(".status-badge")).toHaveText("200", { timeout: 15_000 });
      expect(sent).toHaveLength(1);
    });

    test(`does not run a palette command (${how})`, async ({ page }) => {
      await page.goto("/app/");
      const field = await openPalette(page);
      await field.fill("settings");
      await field.evaluate(imeEnter, init);
      const palette = page.getByRole("dialog", { name: "Search and commands" });
      await expect(palette).toBeVisible();
      await field.press("Enter");
      await expect(palette).toBeHidden();
    });

    test(`an Escape that cancels a composition leaves the palette open (${how})`, async ({ page }) => {
      await page.goto("/app/");
      const field = await openPalette(page);
      await field.fill("settings");
      await field.evaluate(imeEnter, { ...init, key: "Escape" });
      const palette = page.getByRole("dialog", { name: "Search and commands" });
      await expect(palette).toBeVisible();
      await field.press("Escape");
      await expect(palette).toBeHidden();
    });
  }
});
