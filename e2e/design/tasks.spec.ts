import { writeFileSync, mkdirSync, renameSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { startBridge, type TestBridge } from "../support/bridge";
import { ECHO } from "../support/echo";

// D0.2: the eight tasks of D1.4, done on today's app the shortest way it offers, each
// input counted. A click is one event, a key press is one, and each character typed is one (a pasted value
// would be one, but nobody pastes a URL they have not copied). The time is the script's, from the first
// input to the result on the screen: the app's own waiting, not a person's, who reads and thinks as well.
// Each task runs three times; docs/benchmark.md gives the median. The counts land in
// test-results/design-tasks/<project>-<task>.json.
//
// D1.4 (row 1.50) counts as the rivals' documentation does: a text entry is one action, however long, so `actions`
// is clicks + keys + entries, beside the characters D0.2 counted. With RECORD=1 each task's first run is recorded
// to docs/benchmark/task-<id>.webm (docs/benchmark.md).

const RUNS = 3;
// A step that is wrong fails at once, not after the test's four minutes.
test.use({ actionTimeout: 10_000 });

/** Counts what a person would do. */
class User {
  clicks = 0;
  keys = 0;
  typed = 0;
  /** Text entries: a value typed into a field, one each however long (D1.4's action). */
  entries = 0;
  constructor(readonly page: Page) {}
  get events(): number {
    return this.clicks + this.keys + this.typed;
  }
  get actions(): number {
    return this.clicks + this.keys + this.entries;
  }
  async click(target: Locator, options: { button?: "right" } = {}): Promise<void> {
    await target.click(options);
    this.clicks++;
  }
  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key);
    this.keys++;
  }
  /** Types into a field: a click to focus it, then one event per character. */
  async type(target: Locator, text: string, focus = true): Promise<void> {
    if (focus) await this.click(target);
    await target.fill(text);
    this.typed += [...text].length;
    this.entries++;
  }
  /** Picks a file in the system's dialog: the click that opens it, and one to choose the file. */
  async pick(opener: Locator, file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
    const chooser = this.page.waitForEvent("filechooser");
    await this.click(opener);
    await (await chooser).setFiles(file);
    this.clicks++;
  }
}

const button = (scope: Page | Locator, name: string | RegExp) =>
  scope.getByRole("button", { name, exact: typeof name === "string" });
const address = (page: Page) => page.locator("input.address-url");
const send = (page: Page) => page.getByRole("button", { name: "Send request" });

/** A Postman collection of two requests, each with a test script, as Postman writes it. */
const POSTMAN = {
  info: {
    name: "Shop",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  item: ["orders", "customers"].map((name) => ({
    name: `List ${name}`,
    event: [
      {
        listen: "test",
        script: { exec: ['pm.test("status is 200", () => pm.response.to.have.status(200));'], type: "text/javascript" },
      },
    ],
    request: { method: "GET", url: `${ECHO}/content/json?list=${name}` },
  })),
};

const file = (name: string, mimeType: string, text: string) => ({ name, mimeType, buffer: Buffer.from(text) });

async function ready(page: Page): Promise<void> {
  await page.goto("/app/");
  await expect(address(page)).toBeVisible();
}

/** Imports the Postman collection and trusts its scripts: what task 2 does, and task 7 starts from. */
async function importAndTrust(user: User): Promise<void> {
  const { page } = user;
  // The tree is empty: its own block offers the same Import menu as the header's, and File… is in it (overhaul S3).
  await user.click(button(page.locator("app-collections-sidebar"), "Import"));
  await user.pick(
    page.getByRole("menuitem", { name: "File…" }),
    file("shop.postman_collection.json", "application/json", JSON.stringify(POSTMAN)),
  );
  const dialog = page.getByRole("dialog", { name: "Import collection" });
  // The shortest road since D5-e: the import ends in the review of the scripts it stored, unapproved.
  await user.click(button(dialog, "Import and review scripts…"));
  await expect(dialog).toHaveCount(0);
  const review = page.getByRole("dialog", { name: "Review scripts" });
  await user.click(button(review, "Trust these scripts"));
  await expect(review).toHaveCount(0);
}

async function run(user: User, collection: string): Promise<Locator> {
  const { page } = user;
  await user.click(page.getByRole("tree").getByText(collection, { exact: true }), { button: "right" });
  await user.click(page.getByRole("menuitem", { name: "Run…" }));
  return page.locator("app-run-view");
}

interface Task {
  id: string;
  name: string;
  /** What has to be in place before the first input: not counted. */
  before?: (page: Page) => Promise<void>;
  do: (user: User) => Promise<void>;
  /** What is put away after the run: not counted. */
  after?: () => Promise<void> | void;
}

/**
 * Task 5 since D4-l (D4.12, DQ10): the bridge the person starts from the failure, with `npx wayfarer-bridge`, on
 * its address. Starting it is the person's, in a terminal, and is not counted here: two actions there (paste the
 * command, Enter) beside the ones counted. A bridge prints its code once, so each run has one of its own.
 */
let bridge: TestBridge | undefined;
async function bridgeStarted(page: Page): Promise<void> {
  bridge = await startBridge();
  await page.evaluate(
    (url) => localStorage.setItem("wayfarer:bridge", JSON.stringify({ route: "auto", url })),
    bridge.url,
  );
  await ready(page);
}

/** From the failure panel: Copy the command, the code the bridge printed, Pair, Send again. */
async function pairInPlace(user: User): Promise<void> {
  const panel = user.page.getByRole("region", { name: "Why there was no response" });
  await user.click(button(panel, "Copy the command"));
  await user.type(panel.getByLabel("Pairing code", { exact: true }), bridge?.pairingCode ?? "");
  await user.click(button(panel, "Pair"));
  await user.click(button(panel, "Send again"));
}

const TASKS: Task[] = [
  {
    id: "1",
    name: "First request from nothing",
    do: async (user) => {
      // D4.2: the caret is in the address when the app opens, and Enter there sends.
      await expect(address(user.page)).toBeFocused();
      await user.type(address(user.page), `${ECHO}/content/json`, false);
      await user.press("Enter");
      await expect(user.page.locator(".status-badge")).toHaveText("200");
    },
  },
  {
    id: "2",
    name: "Import a Postman collection with scripts and run it",
    do: async (user) => {
      await importAndTrust(user);
      const view = await run(user, "Shop");
      await user.click(button(view, "Run"));
      await expect(view.getByText("The run is complete")).toBeVisible({ timeout: 30_000 });
      await expect(view).toContainText("2 passed");
    },
  },
  {
    id: "3",
    name: "Add an environment and switch to it",
    do: async (user) => {
      const { page } = user;
      // The toolbar's environment menu ends with New environment… (the Environments button left it in #807).
      await user.click(page.getByRole("banner").getByRole("combobox", { name: "Environment" }));
      await user.click(page.getByRole("option", { name: "New environment…" }));
      // The new environment is a row named in place, and Enter makes it (U-044).
      await user.type(page.locator("#new-env-name-input"), "Staging", false);
      await user.press("Enter");
      await user.click(button(page, "Add variable"));
      // The caret is in the new row's name (U-145).
      await expect(page.getByPlaceholder("Name", { exact: true }).last()).toBeFocused();
      await user.type(page.getByPlaceholder("Name", { exact: true }).last(), "baseUrl", false);
      await user.type(page.getByPlaceholder("Value", { exact: true }).last(), ECHO);
      // Made while none is in use, it is the one in use (L-19): the toolbar's select is not part of the task.
      await expect(page.getByRole("banner").getByRole("combobox", { name: "Environment" })).toContainText("Staging");
    },
  },
  {
    id: "4",
    name: "Use a secret without it touching disk",
    do: async (user) => {
      const { page } = user;
      const passphrase = "correct horse battery staple";
      // The toolbar's environment menu ends with New environment… (the Environments button left it in #807).
      await user.click(page.getByRole("banner").getByRole("combobox", { name: "Environment" }));
      await user.click(page.getByRole("option", { name: "New environment…" }));
      // The new environment is a row named in place, and Enter makes it (U-044).
      await user.type(page.locator("#new-env-name-input"), "Prod", false);
      await user.press("Enter");
      await user.click(button(page, "Add variable"));
      await user.type(page.getByPlaceholder("Name", { exact: true }).last(), "token");
      await user.type(page.getByPlaceholder("Value", { exact: true }).last(), "s3cr3t-value");
      await user.click(button(page, /^Mark .* as secret$/).last());
      const create = page.getByRole("region", { name: "Environments", exact: true });
      await user.type(create.getByLabel("Passphrase", { exact: true }), passphrase, false);
      await user.type(create.getByLabel("Confirm passphrase", { exact: true }), passphrase);
      await user.click(button(create, "Set up vault"));
      await expect(page.getByText("Secret stored")).toBeVisible();
      // The environments are a tab (D4.5): back to the request's.
      await user.click(page.getByRole("tablist", { name: "Open requests" }).getByRole("tab").first());
      // Made while none is in use, it is the one in use (L-19, U-203): the toolbar's select is not part of the task.
      await expect(page.getByRole("banner").getByRole("combobox", { name: "Environment" })).toContainText("Prod");
      await user.type(address(page), `${ECHO}/echo?token={{token}}`);
      await user.click(send(page));
      await expect(page.locator(".status-badge")).toHaveText("200");
    },
  },
  {
    id: "5a",
    name: "Find why a request failed: CORS",
    before: bridgeStarted,
    // The cause is named when the bridge's answer arrives: what the page could not get, the bridge got.
    do: async (user) => {
      await user.type(address(user.page), `${ECHO}/cors/none`);
      await user.click(send(user.page));
      await pairInPlace(user);
      await expect(user.page.locator(".status-badge")).toHaveText("200", { timeout: 15_000 });
      await expect(user.page.locator(".record-toggle")).toHaveText("Record");
    },
    after: () => bridge?.stop(),
  },
  {
    id: "5b",
    name: "Find why a request failed: DNS",
    before: bridgeStarted,
    // The cause is named in the failure panel: the name does not resolve.
    do: async (user) => {
      await user.type(address(user.page), "http://no-such-host.invalid/");
      await user.click(send(user.page));
      await pairInPlace(user);
      await expect(user.page.locator(".failure-panel")).toContainText("Could not find no-such-host.invalid", {
        timeout: 15_000,
      });
    },
    after: () => bridge?.stop(),
  },
  {
    id: "5c",
    name: "Find why a request failed: 401",
    do: async (user) => {
      await user.type(address(user.page), `${ECHO}/status/401`);
      await user.click(send(user.page));
      await expect(user.page.locator(".status-badge")).toHaveText("401");
      // The record says which credential went: none was filled, nothing was masked (D4.12).
      await user.click(user.page.locator(".record-toggle"));
      await expect(user.page.locator(".record-secrets")).toHaveText("Nothing was filled from the vault.");
    },
  },
  {
    id: "6",
    name: "Send the same request to a teammate",
    before: async (page) => {
      await address(page).fill(`${ECHO}/content/json?shared=1`);
    },
    do: async (user) => {
      // No sharing yet (phase T): the shortest way is a cURL command on the clipboard, sent by other means.
      await user.click(button(user.page, "Copy as cURL"));
      await user.click(user.page.getByRole("menuitem", { name: "Copy as cURL", exact: true }));
      // The screen says what was copied (U-050).
      await expect(user.page.locator("app-address-row .copy-note")).toHaveText("Copied as cURL.");
    },
  },
  {
    id: "7",
    name: "Run a collection with a data file and read the report",
    before: async (page) => {
      await importAndTrust(new User(page));
      const view = await run(new User(page), "Shop");
      await button(view, "Run").click();
      await expect(view.getByText("The run is complete")).toBeVisible({ timeout: 30_000 });
      await page.reload();
      await expect(address(page)).toBeVisible();
    },
    do: async (user) => {
      const view = await run(user, "Shop");
      await user.pick(button(view, "Data file…"), file("ids.csv", "text/csv", "id\n1\n2\n"));
      await user.click(button(view, "Run"));
      await expect(view.getByText("The run is complete")).toBeVisible({ timeout: 30_000 });
      await expect(view).toContainText("4 passed");
    },
  },
  {
    id: "8",
    name: "Find a request sent last week",
    before: async (page) => {
      // Last week, three requests; today, one more.
      await page.clock.setFixedTime(new Date(Date.now() - 7 * 24 * 3600_000));
      for (const path of ["/content/json?report=weekly", "/status/204", "/content/xml"]) {
        await address(page).fill(`${ECHO}${path}`);
        await send(page).click();
        await expect(page.locator(".status-badge")).toBeVisible();
      }
      await page.clock.setFixedTime(new Date());
      await address(page).fill(`${ECHO}/content/text`);
      await send(page).click();
      await expect(page.locator(".status-badge")).toBeVisible();
    },
    do: async (user) => {
      const { page } = user;
      await user.click(button(page, "History"));
      const history = page.getByRole("dialog", { name: /history/i });
      await user.type(history.getByPlaceholder("Search by name, address, method or status"), "weekly");
      await user.click(history.getByText(/report=weekly/).first());
      await expect(address(page)).toHaveValue(/report=weekly/);
    },
  },
];

interface Measure {
  id: string;
  name: string;
  clicks: number;
  keys: number;
  typed: number;
  entries: number;
  actions: number;
  events: number;
  seconds: number[];
  /** For a failure (task 5): what the response pane says, the user's lead to the cause. */
  says?: string;
}

for (const task of TASKS) {
  test(`task ${task.id}: ${task.name}`, async ({ browser }, info) => {
    test.setTimeout(240_000);
    const seconds: number[] = [];
    let counted: User | undefined;
    let says: string | undefined;
    for (let i = 0; i < RUNS; i++) {
      // Each run in a browser of its own: nothing stored, nothing cached.
      const record = process.env["RECORD"] && i === 0;
      const context = await browser.newContext({
        ...info.project.use,
        viewport: { width: 1440, height: 900 },
        ...(record && { recordVideo: { dir: "test-results/design-tasks/video", size: { width: 1440, height: 900 } } }),
      });
      const page = await context.newPage();
      await ready(page);
      await task.before?.(page);
      const user = new User(page);
      const start = performance.now();
      await task.do(user);
      seconds.push((performance.now() - start) / 1000);
      await task.after?.();
      if (task.id.startsWith("5"))
        says = (await page.locator("app-response-viewer").innerText()).replace(/\s+/g, " ").trim();
      const video = page.video();
      await context.close();
      if (record && video) {
        mkdirSync("docs/benchmark", { recursive: true });
        renameSync(await video.path(), `docs/benchmark/task-${task.id}.webm`);
      }
      if (counted && counted.events !== user.events) throw new Error(`task ${task.id}: the count changed between runs`);
      counted = user;
    }
    if (!counted) return;
    const { clicks, keys, typed, entries, events, actions } = counted;
    const measure: Measure = {
      id: task.id,
      name: task.name,
      clicks,
      keys,
      typed,
      entries,
      events,
      actions,
      seconds,
      says,
    };
    mkdirSync("test-results/design-tasks", { recursive: true });
    writeFileSync(`test-results/design-tasks/${info.project.name}-${task.id}.json`, `${JSON.stringify(measure)}\n`);
  });
}
