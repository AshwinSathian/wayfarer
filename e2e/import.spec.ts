import { readFile, readdir } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { dumpIdb, openEnvironments, openFolder, send } from "./support/app";

// P4.1: the one road by which a file reaches the stores. Read, map and
// check (in a worker), report, confirm, write. Run with CI=1 (the built app).

const meta = (id: string) => ({ id, createdAt: 1, updatedAt: 1 });
const none = { pre: "", post: "" };
const request = (id: string, name: string, fields: Record<string, unknown> = {}) => ({
  id,
  meta: meta(id),
  collectionId: "col-import",
  name,
  order: 0,
  method: "GET",
  url: `https://api.example.test/${id}`,
  params: [],
  headers: [],
  body: { mode: "none" },
  auth: { type: "inherit" },
  scripts: none,
  tests: [],
  settings: {},
  ...fields,
});
const collection = (requests: unknown[], folders: unknown[] = []) => ({
  $id: "wayfarer/collection",
  meta: meta("file"),
  collection: {
    id: "col-import",
    meta: meta("col-import"),
    name: "Imported collection",
    order: 0,
    variables: [],
    auth: { type: "none" },
    scripts: none,
  },
  folders,
  requests,
});
const file = (name: string, content: unknown) => ({
  name,
  mimeType: "application/json",
  buffer: Buffer.from(typeof content === "string" ? content : JSON.stringify(content)),
});

const pick = (page: Page, picked: ReturnType<typeof file>) =>
  page.locator('app-collections-sidebar input[type="file"]').setInputFiles(picked);
const dialog = (page: Page, name = "Import collection") => page.getByRole("dialog", { name, exact: true });
/** Every store, as text: what "nothing was stored" is compared on. */
const stored = async (page: Page) => JSON.stringify(await dumpIdb(page));

test("@claim:C-054 an import shows what it will add and what it could not keep before anything is stored; cancelled, it stores nothing", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const before = await stored(page);

  await pick(
    page,
    file(
      "shared.json",
      collection(
        [
          request("r-1", "Plain"),
          request("r-2", "With a cookie jar", { scripts: { pre: "const jar = pm.cookies.jar();", post: "" } }),
        ],
        [
          {
            id: "f-1",
            meta: meta("f-1"),
            collectionId: "col-import",
            name: "A folder",
            order: 0,
            variables: [],
            auth: { type: "inherit" },
            scripts: none,
          },
        ],
      ),
    ),
  );
  const report = dialog(page);
  // What it is and what it will add.
  await expect(report.locator(".import-report")).toContainText("Wayfarer collection");
  await expect(report.locator(".import-report")).toContainText(
    '"shared.json" will add 1 collection, 1 folder and 2 requests.',
  );
  // What it could not keep: a script that uses what the app does not have, named by where it is.
  // The warnings link to the doc that explains them (U-166).
  const doc = report.locator(".import-warnings").getByRole("link", { name: "What the warnings mean" });
  await expect(doc).toHaveAttribute("href", "../docs/import/#what-the-report-warns-about");
  await expect(report.locator(".import-warnings")).toContainText(
    'Request "With a cookie jar". Its pre-request script uses pm.cookies.jar, which Wayfarer does not have, so the script stops with an error there.',
  );
  // The report is on screen and nothing is stored yet.
  expect(await stored(page)).toBe(before);

  await report.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(report).toHaveCount(0);
  expect(await stored(page)).toBe(before);
  await expect(page.getByText("Imported collection", { exact: true })).toHaveCount(0);

  // Chosen again and confirmed: it is stored, untrusted, with its scripts not approved.
  await pick(page, file("shared.json", collection([request("r-1", "Plain")])));
  await report.getByRole("button", { name: "Import", exact: true }).click();
  await expect(report).toHaveCount(0);
  await expect(page.getByText("Imported collection", { exact: true })).toBeVisible();
  const after = await dumpIdb(page);
  expect(after["collections"]).toMatchObject([{ name: "Imported collection", scriptTrust: { trusted: false } }]);
  expect(after["requests"]).toHaveLength(1);
});

test("a file of no known format is refused with a message that names the formats, and nothing is stored", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const before = await stored(page);

  await pick(page, file("unknown.json", { raml: "1.0", title: "Not a format the app reads" }));
  const refused = dialog(page, "Import");
  await expect(refused.getByRole("alert")).toContainText('"unknown.json" was not imported');
  await expect(refused.getByRole("alert")).toContainText(
    'It reads a Wayfarer collection ("$id": "wayfarer/collection"), a Wayfarer environments file ("$id": "wayfarer/environments"), a Postman collection (v2.0 or v2.1), a Postman environment or globals file, an Insomnia export (format 4 or 5, JSON or YAML), an OpenAPI 3.0 or 3.1 or Swagger 2.0 description (JSON or YAML), a HAR 1.2 file, and a cURL command.',
  );
  await expect(refused.getByRole("button", { name: "Import", exact: true })).toBeDisabled();
  await refused.getByRole("button", { name: "Cancel", exact: true }).click();

  // A file of a known format with a wrong field: each problem by its path.
  await pick(page, file("broken.json", collection([request("r-1", "Broken", { method: "get it" })])));
  await expect(refused.getByRole("alert")).toContainText("requests[0].method — Value must be an HTTP method");
  await refused.getByRole("button", { name: "Cancel", exact: true }).click();
  expect(await stored(page)).toBe(before);
});

test("the report says what a collection needs of its receiver: the secrets it names and the credentials it masked", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const base = collection([request("r-1", "Plain")]);
  const shared = {
    ...base,
    collection: {
      ...base.collection,
      variables: [{ key: "api-token", value: "{{$secret.s-sender}}", enabled: true }],
      auth: { type: "bearer", token: "***" },
    },
  };
  await pick(page, file("shared.json", shared));
  const report = dialog(page);
  await expect(report.getByText("Needs 1 secret you do not have:", { exact: true })).toBeVisible();
  await expect(report.getByRole("list", { name: "Secrets' names" }).getByRole("listitem")).toHaveText(["api-token"]);
  await expect(
    report.getByText("A request that uses it is not sent until you give the variable a value.", { exact: true }),
  ).toBeVisible();
  await expect(
    report.getByText("1 credential was not shared and is ***. Type yours in Auth.", { exact: true }),
  ).toBeVisible();
  await expect(report.getByRole("list", { name: "Hosts its requests go to" })).toBeVisible();
  await report.getByRole("button", { name: "Cancel", exact: true }).click();
});

// Loupe: a file or a link could turn off the certificate check for its requests, and the report said nothing of it.
test("the report names the requests that do not check the server's certificate", async ({ page }) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const before = await stored(page);
  const insecure = { settings: { tlsInsecure: true } };
  await pick(
    page,
    file(
      "insecure.json",
      collection([
        request("r-1", "Health", insecure),
        request("r-2", "Plain"),
        request("r-3", "Self-signed", insecure),
      ]),
    ),
  );
  const report = dialog(page);
  await expect(report.getByText("2 requests do not check the server's certificate:", { exact: true })).toBeVisible();
  await expect(report.getByRole("list", { name: "Requests", exact: true }).getByRole("listitem")).toHaveText([
    "Health",
    "Self-signed",
  ]);
  await expect(
    report.getByText(
      `Through the Local Bridge they accept any certificate; untick "Do not verify the server's certificate" in a request's Network tab to check it.`,
      { exact: true },
    ),
  ).toBeVisible();
  await report.getByRole("button", { name: "Cancel", exact: true }).click();
  expect(await stored(page)).toBe(before);
});

test("one road: a collection file picked with the Environments panel's Import is imported as the collection it is", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/app/");
  await openEnvironments(page);
  await page
    .locator('app-environments-manager input[type="file"]')
    .setInputFiles(file("shared.json", collection([request("r-1", "Plain")])));
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(page.getByRole("tree").getByText("Imported collection", { exact: true })).toBeVisible();
});

test("the worker and the importers are not in the page the server sends, and are fetched when a file is picked", async ({
  page,
}) => {
  const dist = "dist/wayfarer/browser";
  const index = await readFile(`${dist}/index.html`, "utf8");
  const initial = [...index.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((match) => match[1]);
  expect(initial.length).toBeGreaterThan(0);
  // The importers say this sentence, and nothing the page loads at the start holds it.
  const marker = "This is not a file Wayfarer can import";
  for (const name of initial) {
    expect(await readFile(`${dist}/${name}`, "utf8"), name).not.toContain(marker);
  }
  const holders = [];
  for (const name of (await readdir(dist)).filter((entry) => entry.endsWith(".js"))) {
    if ((await readFile(`${dist}/${name}`, "utf8")).includes(marker)) holders.push(name);
  }
  expect(holders).toHaveLength(1);
  expect(holders[0]).toMatch(/^worker-[A-Z0-9]{8}\.js$/);

  const scripts: string[] = [];
  page.on("request", (sent) => scripts.push(new URL(sent.url()).pathname.replace(/^\/app\//, "")));
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  expect(scripts).not.toContain(holders[0]);
  await pick(page, file("shared.json", collection([request("r-1", "Plain")])));
  await expect(dialog(page)).toBeVisible();
  expect(scripts).toContain(holders[0]);
});

test("5,000 requests in one file import, and the page says how long it took", async ({
  page,
  browserName,
}, testInfo) => {
  test.skip(browserName !== "chromium", "The plan's AC is Chromium; the time is recorded there.");
  test.slow();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Shaped like a Postman export of a large API: 100 folders of 50 requests, each with headers, a JSON body and a test script.
  const folders = Array.from({ length: 100 }, (_, f) => ({
    id: `f-${f}`,
    meta: meta(`f-${f}`),
    collectionId: "col-import",
    name: `Folder ${f}`,
    order: f,
    variables: [],
    auth: { type: "inherit" },
    scripts: none,
  }));
  const requests = Array.from({ length: 5000 }, (_, r) =>
    request(`r-${r}`, `Request ${r}`, {
      folderId: `f-${r % 100}`,
      order: r,
      method: "POST",
      url: `{{baseUrl}}/v1/resources/${r}?expand=owner&page={{page}}`,
      headers: [
        { key: "Content-Type", value: "application/json", enabled: true },
        { key: "X-Request-Id", value: "{{$guid}}", enabled: true },
      ],
      body: {
        mode: "raw",
        raw: {
          language: "json",
          text: JSON.stringify(
            { id: r, name: `resource ${r}`, tags: ["a", "b", "c"], nested: { enabled: true, note: "x".repeat(200) } },
            null,
            2,
          ),
        },
      },
      scripts: {
        pre: "",
        post: `pm.test("status is 200", () => pm.response.to.have.status(200));\npm.environment.set("last", String(${r}));`,
      },
    }),
  );
  const big = file("large.json", collection(requests, folders));
  expect(big.buffer.byteLength).toBeLessThan(10 * 1024 * 1024);
  expect(big.buffer.byteLength).toBeGreaterThan(3 * 1024 * 1024);

  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const started = Date.now();
  await pick(page, big);
  const report = dialog(page);
  await expect(report.locator(".import-report")).toContainText(
    "will add 1 collection, 100 folders and 5000 requests.",
    { timeout: 60_000 },
  );
  const reported = Date.now();
  await report.getByRole("button", { name: "Import", exact: true }).click();
  await expect(report).toHaveCount(0, { timeout: 60_000 });
  await expect(page.getByText("Imported collection", { exact: true })).toBeVisible({ timeout: 60_000 });
  const done = Date.now();

  const counts = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("wayfarer");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const count = (name: string) =>
      new Promise<number>(
        (resolve) =>
          (db.transaction(name).objectStore(name).count().onsuccess = (event) =>
            resolve((event.target as IDBRequest<number>).result)),
      );
    const result = [await count("collections"), await count("folders"), await count("requests")];
    db.close();
    return result;
  });
  expect(counts).toEqual([1, 100, 5000]);
  expect(errors).toEqual([]);
  // Recorded, not asserted (plan R6): Appendix A has the readings; the plan's number to compare with is 10 s.
  const timing = `import of 5,000 requests (${big.buffer.byteLength} B): report after ${reported - started} ms, stored after ${done - started} ms`;
  testInfo.annotations.push({ type: "timing", description: timing });
  console.log(timing);
});

// P4.2: a Postman file takes the same road.
const POSTMAN = "https://schema.getpostman.com/json/collection/v2.1.0/collection.json";

test("@claim:C-058 a Postman collection imports with a report of what could not be kept; its auth is inherited, and its scripts wait for a review", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const before = await stored(page);
  const shop = {
    info: { name: "Shop API", description: "From Postman", schema: POSTMAN },
    auth: {
      type: "apikey",
      apikey: [
        { key: "key", value: "X-Shop-Key", type: "string" },
        { key: "value", value: "k-1", type: "string" },
        { key: "in", value: "header", type: "string" },
      ],
    },
    variable: [{ key: "base", value: "http://127.0.0.1:4300" }],
    item: [
      {
        name: "Admin",
        item: [
          {
            name: "List",
            request: {
              method: "GET",
              header: [],
              url: { raw: "{{base}}/echo?x=1", host: ["{{base}}"], path: ["echo"], query: [{ key: "x", value: "1" }] },
            },
            response: [{ name: "An example" }],
          },
          {
            name: "Signed",
            event: [
              { listen: "test", script: { type: "text/javascript", exec: ["pm.test('from Postman', () => {});"] } },
            ],
            request: {
              method: "POST",
              header: [],
              auth: { type: "oauth2", oauth2: [{ key: "accessToken", value: "not-kept", type: "string" }] },
              body: { mode: "raw", raw: "{}", options: { raw: { language: "json" } } },
              url: "{{base}}/echo",
            },
          },
        ],
      },
    ],
  };

  await pick(page, file("shop.postman_collection.json", shop));
  const report = dialog(page);
  await expect(report.locator(".import-report")).toContainText("Postman collection");
  await expect(report.locator(".import-report")).toContainText(
    '"shop.postman_collection.json" will add 1 collection, 1 folder and 2 requests.',
  );
  await expect(report.locator(".import-warnings")).toContainText(
    'Request "Signed". The OAuth 2.0 token in the file is not kept: get one in the Auth tab.',
  );
  await expect(report.locator(".import-warnings")).toContainText('Collection "Shop API". 1 saved response is left out');
  expect(await stored(page)).toBe(before);

  await report.getByRole("button", { name: "Import", exact: true }).click();
  await expect(report).toHaveCount(0);
  const after = await dumpIdb(page);
  expect(after["collections"]).toMatchObject([
    {
      name: "Shop API",
      description: "From Postman",
      auth: { type: "apikey", key: "X-Shop-Key", value: "k-1", in: "header" },
      variables: [{ key: "base", value: "http://127.0.0.1:4300", enabled: true }],
      scriptTrust: { trusted: false },
    },
  ]);
  expect(after["folders"]).toMatchObject([{ name: "Admin", auth: { type: "inherit" } }]);
  const requests = after["requests"] as { name: string; auth: unknown; scripts: { post: string }; url: string }[];
  expect(requests.find((doc) => doc.name === "List")).toMatchObject({
    url: "{{base}}/echo?x=1",
    auth: { type: "inherit" },
  });
  // OAuth 2.0 as the file had it (P4.7): the type, with no grant said, and no token.
  expect(requests.find((doc) => doc.name === "Signed")).toMatchObject({
    auth: { type: "oauth2", grant: "authorization_code", tokenUrl: "" },
    scripts: { pre: "", post: "pm.test('from Postman', () => {});" },
  });
  expect(JSON.stringify(after)).not.toContain("not-kept");

  // The request that inherits is sent with the collection's key.
  await page.getByRole("tree").getByText("Shop API", { exact: true }).click();
  await page.keyboard.press("ArrowRight");
  await openFolder(page, "Admin");
  await page.getByRole("tree").getByText("List", { exact: true }).click();
  await expect(page.locator("input.address-url")).toHaveValue("{{base}}/echo?x=1");
  const [sent] = await Promise.all([
    page.waitForRequest(
      (candidate) => candidate.url() === "http://127.0.0.1:4300/echo?x=1" && candidate.method() === "GET",
    ),
    send(page),
  ]);
  expect(sent.headers()["x-shop-key"]).toBe("k-1");
});

test("@claim:C-058 a Postman environment imports as an environment, and Postman's globals as one that says so", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();

  await pick(
    page,
    file("staging.postman_environment.json", {
      name: "Staging",
      values: [
        { key: "host", value: "staging.test", enabled: true },
        { key: "old", value: "x", enabled: false },
      ],
      _postman_variable_scope: "environment",
    }),
  );
  const report = dialog(page, "Import environments");
  await expect(report.locator(".import-report")).toContainText("Postman environment");
  await report.getByRole("button", { name: "Import", exact: true }).click();
  await expect(report).toHaveCount(0);

  await pick(page, file("workspace.postman_globals.json", [{ key: "g", value: "1", enabled: true }]));
  await expect(report.locator(".import-warnings")).toContainText("Postman's globals are imported as an environment");
  await report.getByRole("button", { name: "Import", exact: true }).click();
  await expect(report).toHaveCount(0);

  const environments = (await dumpIdb(page))["environments"] as { name: string; vars: unknown[] }[];
  expect(environments.map((environment) => environment.name).sort()).toEqual(["Postman globals", "Staging"]);
  expect(environments.find((environment) => environment.name === "Staging")?.vars).toEqual([
    { key: "host", value: "staging.test", enabled: true },
    { key: "old", value: "x", enabled: false },
  ]);
});

// U-015, U-098, U-133: the review shows each item as it will be stored, one line each, counts that agree with their
// noun, and the variables the requests use that nothing in the file gives a value.
test("the review lists each item as it is stored and says which variables the file leaves without a value", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const folder = {
    id: "f-1",
    meta: meta("f-1"),
    collectionId: "col-import",
    name: "Orders",
    order: 0,
    variables: [],
    auth: { type: "inherit" },
    scripts: none,
  };
  await pick(
    page,
    file(
      "shop.json",
      collection(
        [
          request("r-1", "Status and body", { url: "{{base}}/status", folderId: "f-1" }),
          request("r-2", "List orders", { url: "{{base}}/orders" }),
        ],
        [folder],
      ),
    ),
  );
  const review = dialog(page);
  const plan = review.getByRole("list", { name: "What is imported" });
  await expect(plan.getByRole("listitem")).toHaveCount(4);
  // Nothing of it is stored yet: every item is new (U-160), not "Replaces".
  await expect(plan.getByRole("listitem").filter({ hasText: "Status and body" })).toHaveText(
    /^Request\s*Status and body\s*New$/,
  );
  await expect(review).toContainText("2 requests in 1 folder go to:");
  await expect(review).toContainText(
    "{{base}} has no value in the file, and both requests use it: give it a value in an environment or in the collection's settings before you send.",
  );
});

// U-160 and U-161: a re-import marked every item "Replaces", whether it was stored or differed, and could not be undone.
// Each item says New, Same or Changes against what is stored, and Undo puts back what the import replaced.
test("a re-import says which items change, and Undo puts back what it replaced", async ({ page }) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const first = collection([request("r-1", "Kept"), request("r-2", "Edited")]);
  const plan = () => dialog(page).getByRole("list", { name: "What is imported" });
  const row = (name: string) => plan().getByRole("listitem").filter({ hasText: name });
  await pick(page, file("shop.json", first));
  await expect(row("Kept")).toContainText("New");
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);

  const second = collection([
    request("r-1", "Kept"),
    request("r-2", "Edited", { url: "https://api.example.test/changed" }),
  ]);
  await pick(page, file("shop.json", second));
  await expect(row("Kept")).toContainText("Same");
  await expect(row("Edited")).toContainText("Changes");
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect.poll(async () => JSON.stringify(await dumpIdb(page))).toContain("https://api.example.test/r-2");
  expect(JSON.stringify(await dumpIdb(page))).not.toContain("https://api.example.test/changed");
});

// receive.md, File step 2: a file of a collection this browser has says so first, counts what it changes here and lists
// the changes before the rest. Import replaces it by id, as before.
test("a file of a collection this browser has says so, counts what it changes, and lists the changes first", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  const shared = file("shop.json", collection([request("r-1", "Kept"), request("r-2", "Edited here")]));
  await pick(page, shared);
  await expect(dialog(page).locator(".import-known")).toHaveCount(0);
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);

  await page.getByRole("tree").getByText("Edited here", { exact: true }).click();
  await page.locator("input.address-url").fill("https://api.example.test/edited-here");
  await page.keyboard.press("ControlOrMeta+s");
  await expect(page.getByRole("img", { name: "Unsaved changes" })).toHaveCount(0);
  await expect.poll(async () => JSON.stringify((await dumpIdb(page)).requests)).toContain("edited-here");

  await pick(page, shared);
  await expect(dialog(page).locator(".import-known")).toContainText(
    "You have this collection: Imported collection. Review what this file changes.",
  );
  await expect(dialog(page).locator(".import-known")).toContainText("1 item changes and 2 are the same.");
  const rows = dialog(page).getByRole("list", { name: "What is imported" }).getByRole("listitem");
  await expect(rows.first()).toHaveText(/^Request\s*Edited here\s*Changes$/);
  await expect(dialog(page).getByRole("status")).toContainText(/^You have this collection: Imported collection\./);
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  // The stored request, not the open tab, which keeps what was typed in it.
  const storedUrl = async () =>
    ((await dumpIdb(page)).requests as { name: string; url: string }[]).find((doc) => doc.name === "Edited here")?.url;
  await expect.poll(storedUrl).toBe("https://api.example.test/r-2");
});

// The security review of #562: a file's request may carry the id of one another collection holds. The import takes it
// from there: the review says so, and Undo puts it back where it was.
test("an item whose id another collection holds says it moves here, and Undo puts it back", async ({ page }) => {
  await page.goto("/app/");
  await expect(page.locator("input.address-url")).toBeVisible();
  await pick(page, file("a.json", collection([request("r-1", "Shared id")])));
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  const other = collection([
    request("r-1", "Shared id", { collectionId: "col-other", url: "https://api.example.test/other" }),
  ]);
  other.collection.id = "col-other";
  other.collection.meta = meta("col-other");
  other.collection.name = "Other collection";
  await pick(page, file("b.json", other));
  await expect(
    dialog(page).getByRole("list", { name: "What is imported" }).getByRole("listitem").filter({ hasText: "Shared id" }),
  ).toContainText("Moves here");
  await dialog(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect.poll(async () => JSON.stringify(await dumpIdb(page))).not.toContain("api.example.test/other");
  expect(JSON.stringify(await dumpIdb(page))).toContain("https://api.example.test/r-1");
});

// Launch QA: a Postman file's report and its script review listed the requests by their number alone, every folder's
// first request together ("Get customer" before "List orders"). Both now follow the tree, each folder before what it holds.
test("the import report and the script review list a collection's items in the order of its tree", async ({ page }) => {
  const test = (name: string) => [{ listen: "test", script: { exec: [`pm.test("${name}", () => {});`] } }];
  const file = {
    info: { name: "Store", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
    item: [
      {
        name: "Orders",
        item: [
          { name: "List orders", request: { method: "GET", url: "https://api.test/orders" }, event: test("a") },
          { name: "Create order", request: { method: "POST", url: "https://api.test/orders" }, event: test("b") },
        ],
      },
      {
        name: "Customers",
        item: [{ name: "Get customer", request: { method: "GET", url: "https://api.test/c" }, event: test("c") }],
      },
      { name: "Health", request: { method: "GET", url: "https://api.test/health" }, event: test("d") },
    ],
  };
  await page.goto("/app/");
  await page.locator('app-collections-sidebar input[type="file"]').setInputFiles({
    name: "store.postman_collection.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(file)),
  });
  const dialog = page.getByRole("dialog", { name: "Import collection" });
  await expect(dialog.getByText("4 requests in 2 folders go to:")).toBeVisible();
  const names = ["Store", "Orders", "List orders", "Create order", "Customers", "Get customer", "Health"];
  const rows = dialog.getByRole("list", { name: "What is imported" }).locator(".import-plan-name");
  await expect(rows).toHaveText(names);
  await dialog.getByRole("button", { name: "Import and review scripts…" }).click();
  const review = page.getByRole("dialog", { name: "Review scripts" });
  await expect(review.locator(".script-review-list li > div > span:first-child")).toHaveText([
    "List orders",
    "Create order",
    "Get customer",
    "Health",
  ]);
});
