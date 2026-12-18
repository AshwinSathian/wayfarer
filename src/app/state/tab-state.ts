import { computed, signal } from "@angular/core";
import {
  emptyRequest,
  newId,
  type BinaryBody,
  type Draft,
  type RequestContent,
  type ResponseEnvelope,
  type Row,
  type RunIteration,
  type StreamEvent,
} from "@wayfarer/core";
import { RequestDoc } from "../models/collections";
import { PastRequest } from "@wayfarer/core";
import { TestResult } from "@wayfarer/core";
import type { ExchangeRecord, SendTimings, SentView } from "@wayfarer/core";
import { VariableToken } from "../services/variable-focus";
import { ResponseExportContext } from "../shared/inspect/response-export-entry";
import { ResponseInspection } from "../shared/inspect/response-inspector";
import { recordedExchange } from "./exchange-view";
import { RunState } from "./run-state";
import { SocketState } from "./socket-state";

/** An event of a stream as the list shows it. */
export type ShownEvent = Omit<StreamEvent, "timeMs"> & { timeMs?: number };
// ponytail: the list is the newest 500 events, each arrival copying the list. A table of every event of a long stream needs a virtual list.
export const SHOWN_EVENTS = 500;

/** The editor's blank row: not sent, and unchecked, until it has a name (L-17). */
export const blankRow = (): Row => ({ key: "", value: "", enabled: false });

/** Names a row in place: the first name switches it on (L-17); after that the switch is the person's. */
export function rename(row: { key: string; enabled: boolean }, key: string): void {
  if (!row.key && key) row.enabled = true;
  row.key = key;
}

export function emptyDraft(): Draft {
  return { ...emptyRequest(), params: [blankRow()], headers: [blankRow()] };
}

/** Rows as they are saved: names trimmed, rows without a name (the editor's blank row) left out. */
function namedRows<T extends { key: string }>(rows: T[]): T[] {
  return rows.map((row) => ({ ...row, key: row.key.trim() })).filter((row) => row.key);
}

/** A draft as it is saved: raw, with literal `{{var}}` text. */
export function contentOf(draft: Draft): RequestContent {
  const { responseId: _response, ...content } = draft;
  const body = { ...content.body };
  if (body.urlencoded) body.urlencoded = namedRows(body.urlencoded);
  if (body.multipart) body.multipart = namedRows(body.multipart);
  return { ...content, params: namedRows(content.params), headers: namedRows(content.headers), body };
}

/** Scripts that wait for a review, and what the review calls them when they are not a history entry's. */
/** A collection, or a folder in it: what holds auth, variables and scripts for the requests in it (P4.9). */
/** What an unsaved request is called: its address without the scheme, or that it is new. Its tab and its first save say it. */
export function unsavedName(url: string): string {
  return url.trim().replace(/^https?:\/\//, "") || "New request";
}

/**
 * What an unsaved request's tab calls it (overhaul S3): the last two parts of the address path ("todos/1"), the host
 * when there is no path, or that it is new. The method is drawn beside it; the whole address is the tab's tooltip.
 * Text that is not an address (a cURL command typed into the field) is shown as it is.
 */
export function tabTitle(url: string): string {
  const text = url.trim();
  if (!text) return "New request";
  if (/\s/.test(text)) return text;
  const rest = text.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[?#]/)[0] ?? "";
  const [host = "", ...path] = rest.split("/");
  const tail = path.filter(Boolean).slice(-2);
  return tail.length ? tail.join("/") : host || text;
}

export interface HolderTarget {
  collectionId: string;
  folderId?: string;
}

export type HeldScripts = RequestContent["scripts"] & { name?: string };

/**
 * One tab of the composer (P5.1): the request being composed in it, what it
 * was opened from, and the response it last received. `WorkspaceStore`,
 * `RequestSave` and `ScriptTrust` read and write the tab that is open.
 */
export class TabState {
  readonly draft = signal<Draft>(emptyDraft());
  /** The saved request this tab was opened from or last saved to. Save writes back to it. */
  readonly bound = signal<RequestDoc | null>(null);
  /** Scripts that came from somewhere else (a history entry) and wait for a review (`ScriptTrust`). */
  readonly heldScripts = signal<HeldScripts | null>(null);
  /** The history entry of the tab's last send, or the one it was opened from: where its response is kept (P5.1). */
  readonly historyKey = signal<number | undefined>(undefined);

  /** The draft as it was when the tab was opened, loaded or saved. */
  readonly baseline = signal("");
  /** The draft differs from what it was opened from or last saved as. */
  readonly dirty = computed(() => this.snapshot() !== this.baseline());

  readonly endpointError = signal("");
  /** Why the tab's last save did not land (U-066): said under the address until a save does. */
  readonly saveError = signal("");
  /** What a pasted cURL command asked for that the app does not do. Shown until the next send or the next request. */
  readonly pasteNotes = signal<string[]>([]);
  readonly loadingState = signal(false);
  /** When the send now on its way started (`Date.now()`): the pane says "Sending…" and the time so far after a second (D3.7). */
  readonly sendingSince = signal<number | null>(null);
  readonly variableTokens = signal<VariableToken[]>([]);
  readonly missingVariableKeys = signal<string[]>([]);
  /** The variables without a value that held the last send back; the composer offers "Send anyway". */
  readonly unresolvedBlocked = signal<string[]>([]);
  /** The last send left the request's scripts out, because they wait for a review. */
  readonly scriptsSkipped = signal(false);

  readonly responseData = signal("");
  readonly responseError = signal("");
  readonly responseBodyIsJson = signal(false);
  readonly responseHeadersView = signal<{ name: string; value: string }[]>([]);
  readonly responseStatusCode = signal<number | undefined>(undefined);
  readonly responseStatusText = signal<string | undefined>(undefined);
  readonly responseIsError = signal(false);
  readonly responseTab = signal<"body" | "headers" | "timings" | "sent" | "tests" | "events">("body");
  readonly responseContentLength = signal<number | undefined>(undefined);
  readonly responseBinary = signal<BinaryBody | null>(null);
  readonly responseRedirectedTo = signal<string | undefined>(undefined);
  /** The redirects followed for the last response through the Local Bridge (P5.4), and why no more were. Not stored. */
  readonly responseRedirects = signal<ResponseEnvelope["redirects"]>(undefined);
  /** The last response was got with the server's certificate not verified. Not stored. */
  readonly responseTlsInsecure = signal(false);
  /** Where the response came from (P6.4's badge); null with no response. */
  readonly responseRoute = signal<"direct" | "bridge" | null>(null);
  /** What the last send did (D4.12): the route, the host, the secrets filled, what was masked and kept. */
  readonly record = signal<ExchangeRecord | null>(null);
  /** What the Sent part shows: the request as history keeps it, masked. Set with the response, from the same entry. */
  readonly sent = signal<SentView | null>(null);
  /** The record is shown beside the response: opened by a failure or by the person, never by a success. */
  readonly recordOpen = signal(false);
  readonly responseContentType = signal("");
  readonly responseHeadersLimited = signal(false);
  readonly responseExportContext = signal<ResponseExportContext | null>(null);
  readonly lastTestResults = signal<TestResult[]>([]);
  /** The console output of the last send's scripts. */
  readonly lastScriptLogs = signal<string[]>([]);
  /** How long the last send's scripts and its request took, each by itself. */
  readonly lastTimings = signal<SendTimings | null>(null);
  /**
   * The events of the last response when it was an event stream (P5.6), the
   * newest `SHOWN_EVENTS` of them: as they arrived, or read from the body
   * when the route gave it whole (the Local Bridge; they then have no time).
   */
  readonly streamEvents = signal<ShownEvent[]>([]);
  /** How many events the stream gave in all. */
  readonly streamCount = signal(0);
  /** What there is to say of the stream: it was stopped, it arrived whole, its body is cut. */
  readonly streamNote = signal("");
  /** The phases and sizes of the last send's request, as the browser measured them. */
  readonly inspection = signal<ResponseInspection | null>(null);
  /** A request a model drafted, accepted into this tab (D4.10): the draft before it, for Undo, while the draft is `after`. */
  readonly drafted = signal<{ before: Draft; after: Draft } | null>(null);

  /** The tab's WebSocket (P5.7), for an address that starts with `ws:` or `wss:`. */
  readonly socket = new SocketState();
  /** A tab that holds a collection run instead of a request (P5.2). It is one from the moment it is opened, and it is not stored. */
  run: RunState | null = null;
  /**
   * The Environments tab (D4.5, DQ9): the environments and their variables, edited where a request is, not in a dialog
   * over the page. One at most; it is not stored.
   */
  environments = false;
  /**
   * A collection's or a folder's settings (D5-e): what it holds for the requests in it, edited where a request is, not
   * in a dialog over the page. One tab a holder; it is not stored.
   */
  holder: HolderTarget | null = null;
  /** A variable a chip asked to see in this tab (U-132): its row is shown, or made. */
  readonly reveal = signal<{ key: string } | null>(null);
  /** A tab that holds no request: a run, the Environments tab or a holder's settings. Nothing is sent or saved from it. */
  get document(): boolean {
    return !!this.run || this.environments || !!this.holder;
  }
  /** Set on the tab a request of a collection run is sent from (P5.2): which iteration, and the data file's row. Such a tab is in no strip. */
  iteration?: RunIteration;
  /** Set for a send that reconnects an event stream (P5.6): the last id the stream gave, sent as `Last-Event-ID` as the server wrote it. */
  lastEventId?: string;
  previewFingerprint = "";
  /** Aborts the send in flight. */
  inFlight: AbortController | null = null;

  constructor(readonly id: string = newId()) {
    this.markClean();
  }

  /** A new tab no one has used: no saved request, nothing typed, nothing sent, and no document in it. */
  empty(): boolean {
    return (
      !this.document &&
      !this.bound() &&
      this.historyKey() === undefined &&
      this.responseStatusCode() === undefined &&
      !this.responseError() &&
      this.snapshot() === JSON.stringify(contentOf(emptyDraft()))
    );
  }

  /** The draft as `baseline` and `dirty` compare it. */
  snapshot(): string {
    return JSON.stringify(contentOf(this.draft()));
  }

  /** The draft as it is now is what the tab holds unchanged: it was just opened, loaded or saved. */
  markClean(): void {
    this.baseline.set(this.snapshot());
  }

  /**
   * Shows the response a history entry recorded, as it is stored: masked, and without a body when none was kept,
   * with its exchange record (D4.12), open when the person asked for the entry.
   */
  showRecorded(entry: PastRequest, open = false): void {
    this.forgetAnswer();
    const view = recordedExchange(entry);
    this.responseIsError.set(view.isError);
    this.responseStatusCode.set(view.statusCode);
    this.responseStatusText.set(view.statusText);
    this.responseHeadersView.set(view.headers);
    this.responseContentType.set(view.contentType);
    this.responseBodyIsJson.set(view.bodyIsJson);
    this.responseData.set(view.data);
    this.responseError.set(view.error);
    this.responseRoute.set(view.route);
    this.record.set(view.record);
    this.sent.set(view.sent);
    this.recordOpen.set(open && !!entry.record);
  }

  /**
   * Another request was put in this tab: the response, the tests and the record of the last send were that one's, and
   * shown beside this request they said it was sent (History keeps them). `historyKey` is the caller's.
   */
  forgetAnswer(): void {
    this.resetResponse();
    this.lastTestResults.set([]);
    this.lastScriptLogs.set([]);
    this.lastTimings.set(null);
  }

  /** `keepSent`: what the send now ending wrote while on its way stays (its export's context, its stream's events). */
  resetResponse({ keepSent = false } = {}): void {
    this.responseData.set("");
    this.responseError.set("");
    this.responseBodyIsJson.set(false);
    this.responseHeadersView.set([]);
    this.responseStatusCode.set(undefined);
    this.responseStatusText.set(undefined);
    this.responseIsError.set(false);
    this.responseContentLength.set(undefined);
    this.responseBinary.set(null);
    this.responseRedirectedTo.set(undefined);
    this.responseRedirects.set(undefined);
    this.responseTlsInsecure.set(false);
    this.responseRoute.set(null);
    this.record.set(null);
    this.sent.set(null);
    this.recordOpen.set(false);
    this.responseContentType.set("");
    this.responseHeadersLimited.set(false);
    this.inspection.set(null);
    // A send set the tab at its press; one chosen while it was on its way is kept.
    if (keepSent) return;
    this.responseTab.set("body");
    this.responseExportContext.set(null);
    this.streamEvents.set([]);
    this.streamCount.set(0);
    this.streamNote.set("");
  }

  /** `saved` is what was written: an edit made while the write was under way is still unsaved. */
  markSaved(saved: RequestContent): void {
    this.baseline.set(JSON.stringify(saved));
  }

  /** A second tab with this one's request: the same draft, saved request and held scripts, so its scripts are trusted as this one's are. */
  copy(): TabState {
    const copy = new TabState();
    copy.draft.set(structuredClone(this.draft()));
    copy.bound.set(this.bound());
    copy.heldScripts.set(this.heldScripts());
    copy.baseline.set(this.baseline());
    // A second tab of a run is a run of the same requests, not yet started.
    if (this.run) copy.run = new RunState(this.run.target);
    return copy;
  }
}
