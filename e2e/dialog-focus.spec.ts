import { expect, test } from "@playwright/test";
import { PASSPHRASE, importMenu, openSettings } from "./support/app";

// A dialog opened from another (an import's report over Settings) gives focus back when it closes. In
// Safari a click does not focus a button, so the element to give it back to was the page itself, and
// Escape then no longer reached Settings (found by C-033 in CI's WebKit).
test("a dialog closed over another leaves focus in the one under it, so Escape still closes that one", async ({
  page,
}) => {
  const file = {
    name: "env.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        $id: "wayfarer/environments",
        environments: [
          { id: "e-1", meta: { id: "e-1", createdAt: 1, updatedAt: 1 }, name: "Focus env", order: 1, vars: [] },
        ],
      }),
    ),
  };
  await page.goto("/app/");
  const settings = await openSettings(page, "Data and storage");
  await settings.getByRole("button", { name: "Import", exact: true }).click();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.getByRole("menuitem", { name: "File…" }).click(),
  ]);
  await chooser.setFiles(file);
  const report = page.getByRole("dialog", { name: "Import environments" });
  await report.getByRole("button", { name: "Import", exact: true }).click();
  await expect(report).toHaveCount(0);
  await expect.poll(() => settings.evaluate((dialog) => dialog.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

/** The accessible name of what has focus, or "BODY" when focus fell to the page. */
const focused = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return !el || el === document.body ? "BODY" : (el.getAttribute("aria-label") ?? el.textContent ?? "").trim();
  });

// loupe, WCAG 2.4.3: the button that opened Set up vault is replaced by "Vault unlocked" once the vault is made, and
// focus went to the page with it.
test("setting up the vault from the keyboard leaves focus on the status bar's vault button", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/app/");
  await page.getByRole("button", { name: "Set up vault to store secrets", exact: true }).focus();
  await page.keyboard.press("Enter");
  const vault = page.getByRole("dialog", { name: "Set up vault", exact: true });
  await vault.locator("#vault-passphrase").fill(PASSPHRASE);
  await vault.locator("#vault-passphrase-confirm").fill(PASSPHRASE);
  await vault.getByRole("button", { name: "Set up vault", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(vault).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Vault unlocked", exact: true })).toBeFocused();
});

// loupe, WCAG 2.4.3: at 820 px the Import menu is in the sidebar's drawer, which the import closes to show the request
// it added; focus went back to the hidden Import button, so to the page.
test("a cURL import from the sidebar's drawer leaves focus on the request it opened, not on the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 820, height: 900 });
  await page.goto("/app/");
  await page.getByRole("button", { name: "Show sidebar", exact: true }).click();
  await importMenu(page, "cURL command…");
  const dialog = page.getByRole("dialog", { name: "Import" });
  await dialog.getByLabel("A cURL command").fill("curl https://api.example.test/users");
  await dialog.getByRole("button", { name: "Import", exact: true }).click();
  await dialog.getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("input.address-url")).toHaveValue("https://api.example.test/users");
  await expect.poll(() => focused(page)).not.toBe("BODY");
  await expect(page.locator("input.address-url")).toBeFocused();
});
