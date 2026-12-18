import { test, expect } from "@playwright/test";

test.describe("Secrets vault", () => {
  test("@claim:C-027 first-use flow: create a vault passphrase, then it's usable to lock/unlock", async ({ page }) => {
    await page.goto("/app/");

    await page.getByRole("button", { name: "Set up vault to store secrets", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Set up vault", exact: true })).toBeVisible();

    const passphraseInputs = page.locator("input[type='password']");
    await passphraseInputs.nth(0).fill("correct horse battery staple");
    await passphraseInputs.nth(1).fill("correct horse battery staple");
    await page.getByRole("button", { name: "Set up vault", exact: true }).click();

    // Vault is now unlocked — the toolbar button flips to the "lock" state.
    await expect(page.getByRole("button", { name: "Vault unlocked", exact: true })).toBeVisible();

    // Locking it should flip the toolbar state back.
    await page.getByRole("button", { name: "Vault unlocked", exact: true }).click();
    await expect(page.getByRole("button", { name: "Vault locked", exact: true })).toBeVisible();

    // The passphrase is the vault's from now on, also before any secret is
    // stored: opening the dialog again asks for it, not for a new one.
    await page.getByRole("button", { name: "Vault locked", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Unlock vault", exact: true })).toBeVisible();
  });

  test("says the passphrase's length before Set up vault is pressed, and names each field for a password manager", async ({
    page,
  }) => {
    await page.goto("/app/");
    await page.getByRole("button", { name: "Set up vault to store secrets", exact: true }).click();
    const setUp = page.getByRole("dialog", { name: "Set up vault", exact: true });
    const passphrase = setUp.getByLabel("Passphrase", { exact: true });
    // The rule is there before anything is typed, and the field is described by it: the button is disabled with a reason.
    await expect(setUp.getByText("A passphrase needs at least 8 characters.")).toBeVisible();
    await expect(passphrase).toHaveAccessibleDescription("A passphrase needs at least 8 characters.");
    await expect(passphrase).toHaveAttribute("autocomplete", "new-password");
    await expect(setUp.getByLabel("Confirm passphrase", { exact: true })).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
    await passphrase.fill("correct horse battery staple");
    await setUp.getByLabel("Confirm passphrase", { exact: true }).fill("correct horse battery staple");
    await setUp.getByRole("button", { name: "Set up vault", exact: true }).click();
    await page.getByRole("button", { name: "Vault unlocked", exact: true }).click();
    await page.getByRole("button", { name: "Vault locked", exact: true }).click();
    const unlock = page.getByRole("dialog", { name: "Unlock vault", exact: true });
    await expect(unlock.getByLabel("Passphrase", { exact: true })).toHaveAttribute("autocomplete", "current-password");
    await expect(unlock.getByText("A passphrase needs at least 8 characters.")).toHaveCount(0);
  });

  test("rejects a mismatched passphrase confirmation on first use", async ({ page }) => {
    await page.goto("/app/");

    await page.getByRole("button", { name: "Set up vault to store secrets", exact: true }).click();
    const passphraseInputs = page.locator("input[type='password']");
    await passphraseInputs.nth(0).fill("first passphrase here");
    await passphraseInputs.nth(1).fill("a different passphrase");
    await page.getByRole("button", { name: "Set up vault", exact: true }).click();

    await expect(page.getByRole("alert").filter({ hasText: /do not match/i })).toBeVisible();
  });
});
