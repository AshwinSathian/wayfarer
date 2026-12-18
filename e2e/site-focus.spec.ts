import { expect, test, type Page } from "@playwright/test";

// WCAG 2.4.7 on the site, as e2e/focus-visible.spec.ts holds it in the app: the site draws no focus ring, so each
// stop the keyboard reaches must not look as it does at rest. A review found stops that did not change by a pixel
// (the landing's pictures, the demo's radios, links in the answers, the comparison tables, the changelog's versions,
// the docs' search) and, in forced colours, none that did.
test.skip(!process.env["CI"] && !process.env["BASE_URL"], "the site is in the production build; run with CI=1");

const PAGES = ["/", "/docs/getting-started/", "/docs/", "/changelog/", "/compare/postman/"];
// The changelog has a version for each release: the first stops are every kind there is.
const MAX_STOPS = 40;

/** Two frames, then every transition the change started has ended (the site's buttons ease their fill and place). */
async function frames(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const transitions = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
    await Promise.allSettled(transitions.map((transition) => transition.finished));
  });
}

/** Tabs through the page and names each stop whose pixels are the same focused and at rest. */
async function stopsWithNoChange(page: Page, tab: string): Promise<string[]> {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(1, 1);
  const same: string[] = [];
  let count = 0;
  const seen = new Set<string>();
  for (let index = 0; index < MAX_STOPS; index++) {
    await page.keyboard.press(tab);
    const id = await page.evaluate((index) => {
      const element = document.activeElement as HTMLElement | null;
      if (!element || element === document.body) return null;
      element.dataset["focusProbe"] ??= String(index);
      element.scrollIntoView({ block: "center", inline: "nearest" });
      return element.dataset["focusProbe"];
    }, index);
    if (id === null || seen.has(id)) break;
    seen.add(id);
    const probe = page.locator(`[data-focus-probe="${id}"]`);
    await frames(page);
    const box = await probe.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const x = Math.max(0, rect.x - 4);
      const y = Math.max(0, rect.y - 4);
      return {
        x,
        y,
        width: Math.min(innerWidth, rect.right + 4) - x,
        height: Math.min(innerHeight, rect.bottom + 4) - y,
        name: (element.getAttribute("aria-label") || element.textContent || element.tagName)
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 40),
      };
    });
    if (box.width < 4 || box.height < 4) continue;
    const { name, ...clip } = box;
    const focused = await page.screenshot({ clip });
    await probe.evaluate((element) => (element as HTMLElement).blur());
    await frames(page);
    const rest = await page.screenshot({ clip });
    if (rest.equals(focused)) same.push(name);
    count++;
    // Tab goes on from the element that had focus.
    await probe.evaluate((element) => (element as HTMLElement).focus());
  }
  expect(count, "the page has stops to check").toBeGreaterThan(3);
  return same;
}

for (const mode of ["light", "dark", "forced colours"] as const) {
  for (const path of PAGES) {
    test(`every stop the keyboard reaches on ${path} shows that it has focus, ${mode}`, async ({
      page,
      browserName,
    }) => {
      // A screenshot at rest and one focused for each of up to 40 stops.
      test.setTimeout(180_000);
      await page.addInitScript(
        (theme) => localStorage.setItem("wayfarer:theme", theme),
        mode === "dark" ? "dark" : "light",
      );
      if (mode === "forced colours") await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      if (path === "/docs/") await expect(page.locator("#search input")).toBeVisible();
      // WebKit's Tab passes over links unless Option is held, as Safari's does by default.
      expect(await stopsWithNoChange(page, browserName === "webkit" ? "Alt+Tab" : "Tab")).toEqual([]);
    });
  }
}
