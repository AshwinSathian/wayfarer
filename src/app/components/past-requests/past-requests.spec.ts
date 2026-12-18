import { ComponentFixture, TestBed } from "@angular/core/testing";
import { PastRequests } from "./past-requests";
import { matches } from "./history-filter";
import { PastRequest } from "@wayfarer/core";
import { Confirm } from "../../ui/confirm";
import { describe, it, beforeEach, expect, vi } from "vitest";
import { historyEntry } from "../../../testing/request-fixtures";
import { HistoryRepository } from "../../data/history-repository";

/** What the store holds: the list is given summaries, and a row opened or exported reads its entry by id. */
let stored: PastRequest[] = [];

describe("PastRequests", () => {
  let component: PastRequests;
  let fixture: ComponentFixture<PastRequests>;

  beforeEach(async () => {
    const confirmationSpy = { confirm: vi.fn() } as unknown as Confirm;
    stored = [];
    await TestBed.configureTestingModule({
      imports: [PastRequests],
      providers: [
        { provide: Confirm, useValue: confirmationSpy },
        {
          provide: HistoryRepository,
          useValue: { get: vi.fn(async (id: number) => stored.find((entry) => entry.id === id) ?? null) },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PastRequests);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("emits events when loading and deleting entries", async () => {
    const request: PastRequest = { id: 1, ...historyEntry({ url: "https://example.com", createdAt: 1 }) };
    fixture.componentRef.setInput("pastRequests", [request]);

    const loadSpy = vi.fn();
    const deleteSpy = vi.fn();
    component.loadRequest.subscribe(loadSpy);
    component.deleteRequest.subscribe(deleteSpy);

    await component.load(request);
    expect(loadSpy).toHaveBeenCalledWith(request);

    const confirmService = TestBed.inject(Confirm) as unknown as {
      confirm: ReturnType<typeof vi.fn>;
    };
    // The user backs out: nothing is deleted.
    confirmService.confirm.mockResolvedValueOnce(false);
    await component.confirmDelete(request, new Event("click"));
    expect(confirmService.confirm).toHaveBeenCalledOnce();
    expect(deleteSpy).not.toHaveBeenCalled();

    // The user accepts.
    confirmService.confirm.mockResolvedValueOnce(true);
    await component.confirmDelete(request, new Event("click"));
    expect(confirmService.confirm.mock.lastCall![0]).toMatchObject({
      message: expect.stringMatching(/^Delete .* from history\?$/),
      acceptLabel: "Delete",
    });
    expect(deleteSpy).toHaveBeenCalledWith(1);
  });

  it("filters by URL, method and status as typed in the search field, and says when nothing matches", async () => {
    const entries = [
      { id: 1, ...historyEntry({ method: "GET", url: "https://api.test/users", status: 200, createdAt: Date.now() }) },
      {
        id: 2,
        ...historyEntry({ method: "POST", url: "https://api.test/orders", status: 500, createdAt: Date.now() }),
      },
      { id: 3, ...historyEntry({ method: "GET", url: "https://other.test/users/500", createdAt: Date.now() }) },
    ];
    expect(entries.filter((entry) => matches(entry, "USERS")).map((entry) => entry.id)).toEqual([1, 3]);
    expect(entries.filter((entry) => matches(entry, "post")).map((entry) => entry.id)).toEqual([2]);
    // A status, or a part of the URL that reads the same.
    expect(entries.filter((entry) => matches(entry, "500")).map((entry) => entry.id)).toEqual([2, 3]);
    expect(entries.filter((entry) => matches(entry, "get api.test  200")).map((entry) => entry.id)).toEqual([1]);
    expect(entries.filter((entry) => matches(entry, "  ")).map((entry) => entry.id)).toEqual([1, 2, 3]);

    fixture.componentRef.setInput("pastRequests", entries);
    await fixture.whenStable();
    const search = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input[type="search"]')!;
    const shown = () => component.groups().flatMap((group) => group.requests.map((request) => request.id));
    expect(shown()).toEqual([1, 2, 3]);

    search.value = "orders";
    search.dispatchEvent(new Event("input"));
    await fixture.whenStable();
    expect(shown()).toEqual([2]);

    search.value = "nothing-like-this";
    search.dispatchEvent(new Event("input"));
    await fixture.whenStable();
    expect(shown()).toEqual([]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain("No request in history matches.");
  });

  it("names the saved request an entry was sent from, with its collection and folders, and finds it by them", async () => {
    const saved: PastRequest = {
      id: 1,
      ...historyEntry({ url: "https://api.test/pets", createdAt: Date.now() }),
      sentFrom: { name: "List pets", path: ["Pet store", "Pets"] },
    };
    const typed: PastRequest = { id: 2, ...historyEntry({ url: "https://api.test/pets/1", createdAt: Date.now() }) };
    expect(matches(saved, "list PETS")).toBe(true);
    expect(matches(saved, "store")).toBe(true);
    expect(matches(typed, "list")).toBe(false);

    fixture.componentRef.setInput("pastRequests", [saved, typed]);
    await fixture.whenStable();
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll(".history-row");
    expect(rows[0].querySelector(".history-name")?.textContent).toBe("List pets");
    expect(rows[0].querySelector(".history-path")?.textContent).toBe("Pet store / Pets");
    expect(rows[1].querySelector(".history-name")).toBeNull();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input[type="search"]')!.placeholder,
    ).toBe("Search by name, address, method or status");
  });

  it("lists model calls with the requests, filtered by kind, found by action, host and model, and loads none (D4.10)", async () => {
    const call: PastRequest = {
      id: 2,
      ...historyEntry({
        method: "POST",
        url: "https://api.openai.com/v1/chat/completions",
        status: 200,
        createdAt: Date.now(),
      }),
      model: { action: "explain", model: "gpt-4.1-mini" },
    };
    const send: PastRequest = { id: 1, ...historyEntry({ url: "https://api.test/users", createdAt: Date.now() }) };
    expect(matches(call, "explain gpt-4.1")).toBe(true);
    expect(matches(call, "api.openai.com")).toBe(true);
    expect(matches(send, "explain")).toBe(false);

    fixture.componentRef.setInput("pastRequests", [call, send]);
    await fixture.whenStable();
    const shown = () => component.groups().flatMap((group) => group.requests.map((request) => request.id));
    expect(shown()).toEqual([2, 1]);
    component.kind.set("models");
    expect(shown()).toEqual([2]);
    component.kind.set("requests");
    expect(shown()).toEqual([1]);

    // A model call opens in place; only a send's entry is loaded into a tab.
    const loadSpy = vi.fn();
    component.loadRequest.subscribe(loadSpy);
    await component.load(call);
    expect(loadSpy).not.toHaveBeenCalled();
  });

  describe("choosing entries for a HAR (P4.6 c)", () => {
    const entries: PastRequest[] = [
      { id: 3, ...historyEntry({ url: "https://api.test/c", createdAt: 3000, status: 200 }) },
      { id: 2, ...historyEntry({ url: "https://api.test/b", createdAt: 2000, status: 500 }) },
      { id: 1, ...historyEntry({ url: "https://other.test/a", createdAt: 1000, status: 200 }) },
    ];
    const boxes = () => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        '.history-row input[type="checkbox"]',
      ),
    ];
    const button = (text: RegExp) =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll("button")].find((candidate) =>
        text.test(candidate.textContent ?? ""),
      ) as HTMLButtonElement;
    const source = () =>
      (
        component as unknown as {
          harSource: () => {
            name: string;
            credentials: boolean;
            exchanges: (options: object) => { request: { url: string } }[];
          } | null;
        }
      ).harSource();

    beforeEach(() => {
      stored = entries;
      fixture.componentRef.setInput("pastRequests", entries);
      // Choosing is a mode: Select… gives the rows their boxes (U-024).
      component.selecting.set(true);
      fixture.detectChanges();
    });

    it("nothing is chosen at first, and the export waits for a choice", () => {
      expect(boxes().map((box) => box.checked)).toEqual([false, false, false]);
      expect(button(/as HAR/).disabled).toBe(true);
    });

    it("ticked entries are exported oldest first, masked as history holds them, under a name of their own", async () => {
      boxes()[0].click();
      boxes()[2].click();
      fixture.detectChanges();
      expect(button(/as HAR/).textContent).toContain("Export 2 as HAR…");
      button(/as HAR/).click();
      await vi.waitFor(() => expect(source()?.name).toBe("wayfarer-history"));
      expect(source()?.credentials).toBe(false);
      expect(
        source()
          ?.exchanges({})
          .map((exchange) => exchange.request.url),
      ).toEqual(["https://other.test/a", "https://api.test/c"]);
    });

    it('"Select all" takes what the search shows, and "Select none" lets go of the same', () => {
      component.query.set("api.test");
      fixture.detectChanges();
      button(/Select all/).click();
      fixture.detectChanges();
      expect(boxes().map((box) => box.checked)).toEqual([true, true]);
      expect(button(/as HAR/).textContent).toContain("Export 2 as HAR…");
      // The entry the search hid was not taken.
      component.query.set("");
      fixture.detectChanges();
      expect(boxes().map((box) => box.checked)).toEqual([true, true, false]);
      boxes()[2].click();
      fixture.detectChanges();
      button(/Select none/).click();
      fixture.detectChanges();
      expect(boxes().map((box) => box.checked)).toEqual([false, false, false]);
    });

    it("an entry deleted since it was ticked is not exported", () => {
      boxes()[0].click();
      boxes()[1].click();
      fixture.componentRef.setInput("pastRequests", entries.slice(1));
      fixture.detectChanges();
      expect(button(/as HAR/).textContent).toContain("Export 1 as HAR…");
    });
  });
  describe("the rail and the diff", () => {
    const withBody = (id: number, url: string, body: string): PastRequest => ({
      id,
      ...historyEntry({ url, createdAt: id * 1000, status: 200 }),
      response: { status: 200, statusText: "OK", headers: [], body: { text: body, truncated: false } },
    });
    const pair = [withBody(2, "https://api.test/b", '{"n":2}'), withBody(1, "https://api.test/a", '{"n":1}')];
    const text = () => (fixture.nativeElement as HTMLElement).textContent ?? "";

    beforeEach(() => {
      stored = pair;
      fixture.componentRef.setInput("pastRequests", pair);
      fixture.detectChanges();
    });

    it("opens an entry in the rail as it was kept, read by its id, and tells the shell", async () => {
      const railOpen = vi.fn();
      component.railChange.subscribe(railOpen);
      fixture.componentRef.setInput("openEntry", { id: 1, compare: false });
      await vi.waitFor(() => expect(text()).toContain("Timings: not recorded."));
      expect(text()).toContain('{"n":1}');
      expect(railOpen).toHaveBeenLastCalledWith(true);
    });

    it("says a send that got no response in the app's words, not in the box of what a server sent", async () => {
      const failed: PastRequest = { id: 3, ...historyEntry({ error: "No response. The browser does not say why." }) };
      stored = [failed, ...pair];
      fixture.componentRef.setInput("pastRequests", stored);
      fixture.componentRef.setInput("openEntry", { id: 3, compare: false });
      const host = fixture.nativeElement as HTMLElement;
      await vi.waitFor(() => expect(text()).toContain("Timings: not recorded."));
      expect(host.querySelector(".detail-body")).toBeNull();
      expect(host.querySelector(".detail-note")?.textContent?.trim()).toBe(
        "No response. The browser does not say why.",
      );
    });

    it("drops a slow read that a later open has passed", async () => {
      let release: (entry: PastRequest | null) => void = () => undefined;
      const slow = new Promise<PastRequest | null>((resolve) => (release = resolve));
      const history = TestBed.inject(HistoryRepository) as unknown as {
        get: { mockImplementationOnce: (read: () => Promise<PastRequest | null>) => void };
      };
      history.get.mockImplementationOnce(() => slow);
      fixture.componentRef.setInput("openEntry", { id: 2, compare: false });
      fixture.detectChanges();
      fixture.componentRef.setInput("openEntry", { id: 1, compare: false });
      await vi.waitFor(() => expect(text()).toContain('{"n":1}'));
      release(pair[0]);
      await new Promise((resolve) => setTimeout(resolve));
      fixture.detectChanges();
      expect(text()).toContain('{"n":1}');
      expect(text()).not.toContain('{"n":2}');
    });

    it("says an entry that is gone since the list was read, and opens nothing", async () => {
      fixture.componentRef.setInput("openEntry", { id: 99, compare: false });
      await vi.waitFor(() => expect(text()).toContain("That entry is no longer in history."));
      expect(text()).not.toContain("Timings: not recorded.");
    });

    it("compares the two ticked entries by path and goes back to the list", async () => {
      component.selecting.set(true);
      fixture.detectChanges();
      const boxes = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        '.history-row input[type="checkbox"]',
      );
      boxes[0].click();
      boxes[1].click();
      fixture.detectChanges();
      const compare = [...(fixture.nativeElement as HTMLElement).querySelectorAll("button")].find(
        (button) => button.textContent === "Compare the two",
      );
      compare?.click();
      await vi.waitFor(() => expect(text()).toContain("$.n"));
      expect(text()).toContain("Secret values are masked in both.");
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(".diff-bar button")?.click();
      fixture.detectChanges();
      expect(text()).not.toContain("$.n");
    });

    it("a header that differs reads as words: Changed, a space, then its name", async () => {
      const dated = (entry: PastRequest, date: string): PastRequest => ({
        ...entry,
        sent: { ...entry.sent, headers: [["X-Run", date]] },
        response: { ...entry.response!, headers: [["date", date]] },
      });
      stored = [dated(pair[0], "Fri"), dated(pair[1], "Sat")];
      fixture.componentRef.setInput("pastRequests", stored);
      fixture.detectChanges();
      component.selecting.set(true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      const boxes = host.querySelectorAll<HTMLInputElement>('.history-row input[type="checkbox"]');
      boxes[0].click();
      boxes[1].click();
      fixture.detectChanges();
      [...host.querySelectorAll("button")].find((button) => button.textContent === "Compare the two")?.click();
      await vi.waitFor(() => expect(host.querySelectorAll(".diff-list li")).toHaveLength(2));
      const rows = [...host.querySelectorAll(".diff-list li")].map((row) =>
        row.textContent?.replace(/\s+/g, " ").trim(),
      );
      expect(rows).toEqual(["Changed date: Fri to Sat", "Changed X-Run: Fri to Sat"]);
    });
  });
});
