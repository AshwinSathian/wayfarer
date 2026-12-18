import { Injectable, computed, effect, inject, type WritableSignal } from "@angular/core";
import {
  FORBIDDEN_METHODS,
  OAuthError,
  PreRequestScriptError,
  SendBlockedError,
  UnresolvedVariablesError,
  assemble,
  bodyContentType,
  bodyTexts,
  buildRequest,
  isBodyMethod,
  runOutcome,
  normalizeUrl,
  oauthOf,
  previewAddress,
  previewValid,
  previewVariables,
  scriptsOf,
  sentAuth,
  sentHeaders,
  validateUrl,
  type BuiltRequest,
  type Composed,
  type OAuth2Auth,
  type RequestExecutionResponse,
  type RequestExecutionSpec,
  type RunSend,
  VariableNestingError,
  VariableResolver,
  browserLimits,
  buildAuthHeaders,
  buildCurl,
  authTexts,
  effectiveAuth,
  folderChain,
  exportBody,
  isHttpMethod,
  newId,
  parseEventStream,
  redactExport,
  sentView,
  copyNote,
  type ExportRequest,
  resolveAuth,
  routeOf,
  type Ancestor,
  type AuthConfig,
  type BrowserLimits,
  type CodeTarget,
  type Draft,
  type ExportBody,
  type ExportSource,
  type FileRef,
  type Route,
  type RedactOptions,
  type RequestBody,
  type RequestContent,
  type RunIteration,
  type RunOutcome,
  type ScopeStack,
  type StreamEvent,
} from "@wayfarer/core";
import { HistoryRepository } from "../data/history-repository";
import { RequestDoc } from "../models/collections";
import { PastRequest } from "@wayfarer/core";
import { CollectionsStore } from "../services/collections-store";
import { EnvironmentsStore } from "../services/environments-store";
import { RequestFiles } from "../services/request-files";
import { RequestExecutionResult, RequestExecutor } from "../services/request-executor";
import { OAuthTokens } from "../services/oauth-tokens";
import { RequestSave } from "../services/request-save";
import { RequestSettings } from "../services/request-settings";
import { SecretsVault } from "../services/secrets-vault";
import { TransportRouter } from "../services/transport-router";
import { NOT_COPIED, writeToClipboard } from "../shared/http/clipboard";
import { buildUrlFromParams, parseParamsFromUrl } from "../shared/http/request-url";

import { ScriptTrust } from "../services/script-trust";
import { Confirm } from "../ui/confirm";
import { valueSources } from "../components/composer/auth-editor/value-sources";
import { SHOWN_EVENTS, TabState, blankRow, contentOf } from "./tab-state";
import { Tabs, forwarded, type Forwarded } from "./tabs";

/** A body as text, for the places that show or copy one. A file or a form has none. */
function textOf(body: BuiltRequest["body"]): string | undefined {
  return typeof body === "string" ? body : undefined;
}

/**
 * A body as it was sent, in the form an export writes: text and fields as
 * they went out (a vault secret in them is masked by the export), a file by
 * the name it was picked under.
 */
function sentExportBody(sent: BuiltRequest["body"], composed: RequestBody): ExportBody {
  if (sent === undefined) return { mode: "none" };
  if (typeof sent === "string")
    return composed.mode === "urlencoded"
      ? { mode: "urlencoded", fields: [...new URLSearchParams(sent)] }
      : { mode: "raw", text: sent };
  if (sent instanceof FormData)
    return {
      mode: "multipart",
      parts: [...sent].map(([name, value]) =>
        typeof value === "string" ? { name, value } : { name, fileName: value.name },
      ),
    };
  return { mode: "binary", fileName: composed.binary?.fileName ?? "" };
}

/**
 * The one request being composed, as a `Draft`, and the response it last
 * received. The composer's panels edit the draft; a saved request holds the
 * same fields.
 *
 * A row editor binds `[(ngModel)]` to a row's own fields, so rows change in
 * place: the panel then calls `refreshVariablePreview`.
 */
@Injectable({ providedIn: "root" })
export class WorkspaceStore {
  private readonly historyRepository = inject(HistoryRepository);
  private readonly environments = inject(EnvironmentsStore);
  private readonly executor = inject(RequestExecutor);
  private readonly files = inject(RequestFiles);
  private readonly collections = inject(CollectionsStore);
  private readonly saved = inject(RequestSave);
  private readonly vault = inject(SecretsVault);
  private readonly settings = inject(RequestSettings);
  private readonly router = inject(TransportRouter);
  private readonly trust = inject(ScriptTrust);
  private readonly confirm = inject(Confirm);
  private readonly oauthTokens = inject(OAuthTokens);
  private readonly tabs = inject(Tabs);

  /** A signal of the tab that is open (P5.1): every field below that is made with it is that tab's own. */
  private ofTab<T>(pick: (tab: TabState) => WritableSignal<T>): Forwarded<T> {
    return forwarded(() => pick(this.tabs.active()));
  }

  /** Whether the draft's scripts may run (`ScriptTrust`). */
  readonly scriptsAllowed = this.trust.allowed;
  /** The draft has a script that is waiting for the user's review. */
  readonly scriptsHeld = computed(() => !this.trust.allowed() && this.hasScripts(this.saved.ancestors(), this.draft()));
  /** The last send left the request's scripts out, for that reason. */
  readonly scriptsSkipped = this.ofTab((tab) => tab.scriptsSkipped);

  readonly draft = this.ofTab((tab) => tab.draft);

  readonly endpointError = this.ofTab((tab) => tab.endpointError);
  readonly saveError = this.ofTab((tab) => tab.saveError);
  /** What a pasted cURL command asked for that the app does not do. Shown until the next send or the next request. */
  readonly pasteNotes = this.ofTab((tab) => tab.pasteNotes);
  readonly loadingState = this.ofTab((tab) => tab.loadingState);
  readonly sendingSince = this.ofTab((tab) => tab.sendingSince);
  readonly variableTokens = this.ofTab((tab) => tab.variableTokens);
  readonly missingVariableKeys = this.ofTab((tab) => tab.missingVariableKeys);
  /** The variables without a value that held the last send back; the composer offers "Send anyway". */
  readonly unresolvedBlocked = this.ofTab((tab) => tab.unresolvedBlocked);

  readonly responseData = this.ofTab((tab) => tab.responseData);
  readonly responseError = this.ofTab((tab) => tab.responseError);
  readonly responseBodyIsJson = this.ofTab((tab) => tab.responseBodyIsJson);
  readonly responseHeadersView = this.ofTab((tab) => tab.responseHeadersView);
  readonly responseStatusCode = this.ofTab((tab) => tab.responseStatusCode);
  readonly responseStatusText = this.ofTab((tab) => tab.responseStatusText);
  readonly responseIsError = this.ofTab((tab) => tab.responseIsError);
  readonly responseTab = this.ofTab((tab) => tab.responseTab);
  readonly responseContentLength = this.ofTab((tab) => tab.responseContentLength);
  readonly responseBinary = this.ofTab((tab) => tab.responseBinary);
  readonly responseRedirectedTo = this.ofTab((tab) => tab.responseRedirectedTo);
  readonly responseRedirects = this.ofTab((tab) => tab.responseRedirects);
  readonly responseTlsInsecure = this.ofTab((tab) => tab.responseTlsInsecure);
  readonly responseRoute = this.ofTab((tab) => tab.responseRoute);
  readonly responseRecord = this.ofTab((tab) => tab.record);
  readonly responseSent = this.ofTab((tab) => tab.sent);
  readonly recordOpen = this.ofTab((tab) => tab.recordOpen);
  readonly responseContentType = this.ofTab((tab) => tab.responseContentType);
  readonly responseHeadersLimited = this.ofTab((tab) => tab.responseHeadersLimited);
  readonly responseInspection = this.ofTab((tab) => tab.inspection);
  readonly responseExportContext = this.ofTab((tab) => tab.responseExportContext);
  readonly lastTestResults = this.ofTab((tab) => tab.lastTestResults);
  /** The console output of the last send's scripts. */
  readonly lastScriptLogs = this.ofTab((tab) => tab.lastScriptLogs);
  /** How long the last send's scripts and its request took, each by itself. */
  readonly lastTimings = this.ofTab((tab) => tab.lastTimings);
  /** The events of the open tab's response, when it is an event stream (P5.6). */
  readonly streamEvents = this.ofTab((tab) => tab.streamEvents);
  readonly streamCount = this.ofTab((tab) => tab.streamCount);
  readonly streamNote = this.ofTab((tab) => tab.streamNote);

  /**
   * Where a `{{variable}}` of the draft gets its value: the active
   * environment, then the folders the request was opened from (the nearest
   * first), then its collection, then the globals. A request not saved yet
   * has no collection.
   */
  /** The scopes of the open tab, read by the variable popover to see whether a value refers to a secret (the vault is not read). */
  readonly scopes = computed<ScopeStack>(() => this.scopesOf(this.tabs.active()));

  /** The same for `tab`, open or not: a send reads its own tab's (session 5B). */
  private scopesOf(tab: TabState): ScopeStack {
    const [collection, ...folders] = this.saved.ancestorsFor(tab.bound());
    return {
      environment: this.environments.activeEnvironment()?.vars,
      // The outermost folder's rows first: a later row wins, so the nearest folder does.
      folder: folders.flatMap((folder) => folder.variables),
      collection: collection?.variables,
      global: this.environments.globals(),
      // A request of a run: the row of the run's data file (P5.2).
      ...(tab.iteration && { data: tab.iteration.data }),
    };
  }
  /** The names of the variables the open tab can use, each once, sorted: what Draft a request may name (D4.10). */
  readonly variableNames = computed(() =>
    [
      ...new Set(
        Object.values(this.scopes()).flatMap((rows) =>
          (rows ?? []).filter((row) => row.enabled && row.key.trim()).map((row) => row.key.trim()),
        ),
      ),
    ].sort(),
  );
  /** What the draft's auth is when it inherits, and from where (P4.9). */
  readonly inheritedAuth = computed(() => effectiveAuth({ type: "inherit" }, this.saved.ancestors()));
  /**
   * The preview before Send (D4.12, DQ8): each variable with where it comes from and what it hides, and the
   * address as it would go. The vault is not read: a secret is *** and named.
   */
  readonly previewVariables = computed(() =>
    previewVariables(this.variableTokens(), this.scopes(), {
      environment: this.environments.activeEnvironment()?.name,
      ancestors: this.saved.ancestors(),
    }),
  );
  readonly previewAddress = computed(() => previewAddress(this.draft().url, this.scopes()));
  /** The address, once its variables are replaced, is one a request can go to: the check a send makes first. */
  readonly addressValid = computed(() => previewValid(this.draft().url, this.scopes()));
  /** The auth the draft is sent with, and who sets it: its own, or its collection's or a folder's. */
  readonly sentAuthSource = computed(() => effectiveAuth(this.draft().auth, this.saved.ancestors()));
  /** Where the values of the auth's variables come from, said on the Auth tab (U-130). */
  readonly authValueSources = computed(() =>
    valueSources(this.variableTokens(), this.environments.activeEnvironment()?.name),
  );
  /**
   * What the browser will do to the draft if it is sent now (plan P2.14):
   * the headers it drops, whether it asks the server first, mixed content.
   * Worked out from the draft as text: no secret is read and no file.
   */
  readonly browserLimits = computed<BrowserLimits>(() => {
    const draft = this.draft();
    const resolver = new VariableResolver(this.scopes());
    const resolve = (text: string): string => {
      try {
        return resolver.resolve(text);
      } catch (error) {
        // Variables in a circle: the send says so. Here the text stands as written.
        if (!(error instanceof VariableNestingError)) throw error;
        return text;
      }
    };
    const headers = [
      ...sentHeaders(draft.headers),
      ...Object.entries(buildAuthHeaders(resolveAuth(this.sentAuth(draft.auth, this.tabs.active()), resolve))),
    ].map(([name, value]): [string, string] => [resolve(name), resolve(value)]);
    const contentType = isBodyMethod(draft.method) ? bodyContentType(draft.body) : undefined;
    if (contentType && !headers.some(([name]) => name.toLowerCase() === "content-type")) {
      headers.push(["Content-Type", contentType]);
    }
    const url = draft.url.trim();
    return browserLimits(
      { method: draft.method, url: url ? normalizeUrl(resolve(url)) : "", headers },
      { origin: location.origin, route: this.firstRoute() },
    );
  });

  constructor() {
    // A change of environment, of the open request's collection or of a
    // variable anywhere goes through no method here, so the {{var}} preview
    // needs its own trigger.
    effect(() => {
      this.scopes();
      this.refreshVariablePreview();
    });
  }

  get shouldShowResponsePanel(): boolean {
    return (
      this.loadingState() ||
      this.streamEvents().length > 0 ||
      this.responseStatusCode() !== undefined ||
      !!this.responseData() ||
      !!this.responseError() ||
      this.responseHeadersView().length > 0 ||
      // A pre-request script that failed: there is no response, and there is what the script wrote.
      this.lastTestResults().length > 0
    );
  }

  patch(change: Partial<Draft>): void {
    this.draft.update((draft) => ({ ...draft, ...change }));
  }

  /** The draft as it is saved: raw, with literal `{{var}}` text. */
  snapshot(): RequestContent {
    return contentOf(this.draft());
  }

  /**
   * A row of the draft was edited in place (a form field, a part, an
   * assertion). The draft is replaced (its rows are not), so that what
   * follows the draft, the tab's unsaved mark among it, sees the change.
   */
  edited(): void {
    this.patch({});
    this.refreshVariablePreview();
  }

  /** Whether this request's redirects are followed through the Local Bridge (P5.4): a browser follows a direct request's whatever this says. Following is the default and is not written down. */
  setFollowRedirects(follow: boolean): void {
    const { followRedirects: _was, ...settings } = this.draft().settings;
    this.patch({ settings: follow ? settings : { ...settings, followRedirects: false } });
  }

  /** The request's own route (P6.4), or null to inherit its collection's, else the device's. */
  setRoute(route: Route | null): void {
    const { route: _was, ...settings } = this.draft().settings;
    this.patch({ settings: route ? { ...settings, route } : settings });
  }

  /** Whether the Local Bridge verifies the server's certificate for this request. Verifying is the default and is not written down. */
  setTlsInsecure(insecure: boolean): void {
    const { tlsInsecure: _was, ...settings } = this.draft().settings;
    this.patch({ settings: insecure ? { ...settings, tlsInsecure: true } : settings });
  }

  /** The body is kept when the method changes: GET and HEAD send none, and it is there again for POST. */
  setMethod(method: string): void {
    this.patch({ method: method.trim().toUpperCase() });
  }

  /** Changes part of the body: its mode, or the content of one mode. */
  setBody(change: Partial<RequestBody>): void {
    this.patch({ body: { ...this.draft().body, ...change } });
    this.refreshVariablePreview();
  }

  /** The URL field was edited: the Params rows mirror its query. */
  setUrl(url: string): void {
    this.patch({ url, params: parseParamsFromUrl(url, this.draft().params) });
    this.refreshVariablePreview();
  }

  /** Replaces the draft with a saved request, or with the request a history entry was sent from. */
  load(request: RequestContent): void {
    this.draft.set({
      ...structuredClone(request),
      params: parseParamsFromUrl(request.url, request.params),
      responseId: this.draft().responseId,
    });
    this.endpointError.set("");
    this.pasteNotes.set([]);
    this.unresolvedBlocked.set([]);
  }

  /** Shows the response a history entry recorded, in the open tab. */
  showRecorded(entry: PastRequest, open = false): void {
    this.tabs.active().showRecorded(entry, open);
  }

  /**
   * A header row was edited in place. The list is replaced (its rows are
   * not), so that what is computed from the draft's headers runs again.
   */
  headersEdited(): void {
    this.patch({ headers: [...this.draft().headers] });
    this.refreshVariablePreview();
  }

  addHeader(): void {
    this.patch({ headers: [...this.draft().headers, blankRow()] });
  }

  removeHeader(index: number): void {
    this.patch({ headers: this.draft().headers.filter((_, i) => i !== index) });
    this.refreshVariablePreview();
  }

  addParam(): void {
    this.patch({ params: [...this.draft().params, blankRow()] });
    this.refreshVariablePreview();
  }

  removeParam(index: number): void {
    const remaining = this.draft().params.filter((_, i) => i !== index);
    this.patch({ params: remaining.length ? remaining : [blankRow()] });
    this.paramsEdited();
  }

  /** A Params row was edited in place: rewrite the URL's query from the rows. */
  paramsEdited(): void {
    const draft = this.draft();
    const next = buildUrlFromParams(draft.url, draft.params);
    if (next !== null) {
      this.patch({ url: next });
      this.refreshVariablePreview();
    }
  }

  addTest(): void {
    this.patch({
      tests: [...this.draft().tests, { id: newId(), target: "status", operator: "equals", expected: "" }],
    });
  }

  removeTest(index: number): void {
    this.patch({ tests: this.draft().tests.filter((_, i) => i !== index) });
  }

  /**
   * Sends the open tab's draft. Resolves to true when the exchange was
   * recorded in history. `allowUnresolved` sends a `{{variable}}` that has no
   * value as that text: the user chose "Send anyway".
   *
   * The send holds its tab (session 5B): from here to its last step it reads
   * and writes `tab`, never "the open tab", which may be another by then.
   */
  async send(
    options: {
      allowUnresolved?: boolean;
      /** Reconnects an event stream: sent as `Last-Event-ID` (P5.6). */ lastEventId?: string;
      /** This send only, by this route: a failed send offers the Local Bridge (U-051). */
      route?: Route;
    } = {},
  ): Promise<boolean> {
    const tab = this.tabs.active();
    tab.endpointError.set("");
    tab.pasteNotes.set([]);
    tab.unresolvedBlocked.set([]);
    // The last response stays in the pane while this one is on its way (D5-e, V1): it is replaced when the answer
    // comes, not blanked at the press. A send opens at the body, unless another tab is chosen while it is out. An
    // event stream's list is the new one's from its first event.
    tab.responseTab.set("body");
    tab.streamEvents.set([]);
    tab.streamCount.set(0);
    tab.streamNote.set("");

    const refusal = this.refusal(tab);
    if (refusal) {
      this.clearResponse(tab);
      tab.endpointError.set(refusal);
      return false;
    }

    // What history will keep of a request that is not saved (U-140): the draft as it was sent.
    const sent = tab.snapshot();
    tab.loadingState.set(true);
    tab.sendingSince.set(Date.now());
    const controller = new AbortController();
    tab.inFlight = controller;

    // A reconnect names the last event it has, as a browser's EventSource does. `assemble` puts it in as it is.
    tab.lastEventId = options.lastEventId;
    let result: RequestExecutionResult;
    try {
      result = await this.exchange(tab, {
        allowUnresolved: options.allowUnresolved ?? false,
        signal: controller.signal,
        ...(options.route && { route: options.route }),
        // An event stream is shown as it arrives (P5.6). The tab's list is the newest events; the count is all of them.
        onEvent: (event) => {
          tab.streamEvents.update((events) => [...events.slice(1 - SHOWN_EVENTS), event]);
          tab.streamCount.update((count) => count + 1);
          tab.responseTab.set("events");
        },
      });
    } catch (error) {
      tab.loadingState.set(false);
      this.clearResponse(tab);
      // Variables that refer to each other in a circle: nothing is sent.
      if (error instanceof SendBlockedError || error instanceof VariableNestingError) {
        if (error instanceof PreRequestScriptError) {
          // There is no response. The Tests tab has what the script did before it failed.
          tab.lastTestResults.set(error.testResults);
          tab.lastScriptLogs.set(error.scriptLogs);
          tab.lastTimings.set(error.timings);
          tab.responseTab.set("tests");
        }
        tab.endpointError.set(error.message);
        tab.unresolvedBlocked.set(error instanceof UnresolvedVariablesError ? error.names : []);
        return false;
      }
      throw error;
    }

    tab.loadingState.set(false);
    // What the send wrote while it was on its way (its export's context, its stream's events) is kept.
    tab.resetResponse({ keepSent: true });
    tab.lastTestResults.set(result.testResults);
    tab.lastScriptLogs.set(result.scriptLogs);
    tab.lastTimings.set(result.timings);
    tab.inspection.set(result.inspection);
    this.applyExecutionResponse(tab, result.response);
    this.applyStream(tab, result);
    // The record opens by itself only on a failure, with what was reported and what to do (D4.12).
    tab.record.set(result.record);
    // From the entry history keeps, masked: the same one, so the Sent part and a reload of it agree.
    tab.sent.set(sentView(result.history));
    tab.recordOpen.set(result.record.failure !== undefined);
    // The jar's cookies that went out (P5.3) are credentials to an export of this exchange, as they are to history.
    if (result.cookieValues.length)
      tab.responseExportContext.update(
        (context) => context && { ...context, credentials: [...context.credentials, ...result.cookieValues] },
      );
    // Where the response is kept: a reload shows it again from there (P5.1).
    tab.historyKey.set((await this.historyRepository.add(result.history, this.settings.historyCap())) ?? undefined);
    // History keeps it: a tab that is not saved has nothing to lose, and is not marked unsaved for it (U-140).
    if (!tab.bound() && tab.historyKey() !== undefined) tab.baseline.set(sent);
    return true;
  }

  /** Nothing of the last response is left: a send that sent nothing has no answer to show. */
  private clearResponse(tab: TabState): void {
    tab.resetResponse();
    tab.lastTestResults.set([]);
    tab.lastScriptLogs.set([]);
    tab.lastTimings.set(null);
    tab.scriptsSkipped.set(false);
  }

  /** `text` with `tab`'s variables replaced. The vault is not read: a secret's reference stays as written. Throws `VariableNestingError`. */
  resolvePlain(tab: TabState, text: string): string {
    return new VariableResolver(this.scopesOf(tab)).resolve(text);
  }

  /** Why `tab`'s request cannot be sent as it is written, or "" when it can: no address, no method, an address that is no URL. */
  private refusal(tab: TabState): string {
    const { url, method } = tab.draft();
    if (!url) return "Type an address to send the request.";
    const methodError = this.methodError(method, tab);
    if (methodError) return methodError;
    try {
      const resolver = new VariableResolver(this.scopesOf(tab));
      if (validateUrl(resolver.resolve(url.trim()))) return "";
      // The address is not one because a variable has no value (U-134): that is the one cause, said once.
      const missing = [...resolver.unresolved].map((name) => `{{${name}}}`);
      if (missing.length)
        return `${missing.join(", ")} ${missing.length === 1 ? "has" : "have"} no value, so the address is not complete. Give ${missing.length === 1 ? "it a value" : "them values"} in an environment or the collection.`;
      return "This is not an address a request can go to. Write it as https://host/path.";
    } catch (error) {
      if (!(error instanceof VariableNestingError)) throw error;
      return error.message;
    }
  }

  /** The route `tab`'s request is sent by (P6.4): its own, else its collection's, else the device's. */
  private routeOf(tab: TabState): Route {
    return routeOf(tab.draft().settings.route, this.collectionRoute(tab), this.router.route());
  }

  private collectionRoute(tab: TabState): Route | undefined {
    const bound = tab.bound();
    return bound ? this.collections.getCollectionTree(bound.collectionId)?.collection.route : undefined;
  }

  /** The route the open tab's request has when it names none: its collection's, else the device's. */
  readonly inheritedRoute = computed(() =>
    routeOf(undefined, this.collectionRoute(this.tabs.active()), this.router.route()),
  );

  /** The route the open tab's request is sent by: its own, else its collection's, else the device's (the strip says it). */
  readonly route = computed(() => this.routeOf(this.tabs.active()));

  /** Where the open tab's request goes first, for what the composer says of it. */
  readonly firstRoute = computed(() => this.router.first(this.routeOf(this.tabs.active())));

  /**
   * One exchange for `tab`: its scripts checked and run, its request built
   * and sent. A send and a request of a run are both this. Throws what
   * `RequestExecutor.execute` throws.
   */
  private async exchange(
    tab: TabState,
    options: {
      allowUnresolved: boolean;
      signal: AbortSignal;
      run?: RunSend;
      onEvent?: (event: StreamEvent) => void;
      route?: Route;
    },
  ): Promise<RequestExecutionResult> {
    const draft = tab.draft();
    // What the request inherits, read once: these are the scripts that are checked, and the ones that run.
    const inherited = this.saved.ancestorsFor(tab.bound());
    // Asked of what is stored now, not of a signal that may be a moment behind.
    const allowed = this.trust.check(inherited, tab);
    const runScripts = allowed instanceof Promise ? await allowed : allowed;
    tab.scriptsSkipped.set(!runScripts && this.hasScripts(inherited, draft));
    // What a pre-request script may move the request away from (plan Q6): the request before the first of them, an inherited one included.
    // In a run it is the request under the variables the run started with: a script of an earlier request may have set the host of this one (C-053).
    const composed: Composed | undefined = options.run
      ? {
          url: draft.url,
          scopes: { ...options.run.baseline, folder: this.scopesOf(tab).folder, data: tab.iteration?.data },
          accepted: options.run.acceptedHosts,
        }
      : runScripts && [...inherited, draft].some((holder) => holder.scripts.pre.trim())
        ? { url: draft.url, scopes: this.scopesOf(tab) }
        : undefined;
    return this.executor.execute({
      runScripts,
      preRequestScript: draft.scripts.pre,
      postRequestScript: draft.scripts.post,
      tests: draft.tests,
      template: contentOf(tab.draft()),
      buildRequest: (request) => this.buildRequestForExecution(tab, request, options.allowUnresolved, composed),
      ...(options.onEvent && { onEvent: options.onEvent }),
      retryUnauthorized: (request) => this.withRenewedToken(tab, request, options.allowUnresolved),
      signal: options.signal,
      route: options.route ?? this.routeOf(tab),
      askRoute: () =>
        this.confirm.confirm({
          title: "Send through the Local Bridge?",
          message: `The browser got no response to ${draft.method} ${draft.url}, and the server may still have received it. Sent again through the Local Bridge, it may arrive twice.`,
          acceptLabel: "Send through the bridge",
          rejectLabel: "Do not send",
        }),
      inherited,
      folderVariables: () => this.scopesOf(tab).folder ?? [],
      ...(tab.iteration && { iteration: tab.iteration }),
      ...this.scriptBinding(tab),
    });
  }

  /**
   * Sends the open tab's request with `query` as its GraphQL body and gives
   * the answer's text (P5.5: a schema is asked for this way). It goes the
   * road of a send, from a tab of its own that is in no strip: the request's
   * address, headers, auth and scripts, the trust gate, the vault, the wire
   * check. Its assertions do not run, and nothing is written to history.
   * Throws with a sentence when the request cannot be sent or got no answer.
   */
  async introspect(query: string): Promise<string> {
    // A copy keeps the binding and the held scripts: its scripts are trusted exactly as the open tab's are.
    const tab = this.tabs.active().copy();
    tab.draft.update((draft) => ({
      ...draft,
      method: "POST",
      body: { mode: "graphql", graphql: { query, variables: "" } },
      tests: [],
    }));
    const refusal = this.refusal(tab);
    if (refusal) throw new Error(refusal);
    const controller = new AbortController();
    tab.inFlight = controller;
    const { response } = await this.exchange(tab, { allowUnresolved: false, signal: controller.signal });
    if (!response.statusCode) throw new Error(response.errorText || "The request got no response.");
    // A GraphQL server may answer an introspection it refuses with 400 and its reason as JSON: the reader says what it holds.
    return response.dataText || response.errorText;
  }

  /** The variables as they stand now, for a run of `collectionId` that is about to start, and the hosts the user has said yes to in it: none yet. */
  startRun(collectionId: string): RunSend {
    return {
      baseline: {
        environment: this.environments.activeEnvironment()?.vars,
        collection: this.collections.getCollectionTree(collectionId)?.collection.variables,
        global: this.environments.globals(),
      },
      acceptedHosts: new Set(),
    };
  }

  /**
   * Sends one saved request as a request of a collection run (P5.2), from a
   * tab of its own that is in no strip: with the scripts, the trust gate,
   * the vault and the wire check of a send, and nothing written to history.
   * Says how it went in the run's words, with the exchange as history would
   * have kept it (masked), for the run's HAR.
   */
  async sendForRun(
    doc: RequestDoc,
    iteration: RunIteration,
    signal: AbortSignal,
    run: RunSend,
  ): Promise<{ outcome: RunOutcome; exchange?: PastRequest; scriptsSkipped: boolean }> {
    const tab = new TabState();
    tab.draft.set({ ...structuredClone(doc), params: parseParamsFromUrl(doc.url, doc.params) });
    tab.bound.set(doc);
    tab.iteration = iteration;
    const controller = new AbortController();
    signal.addEventListener("abort", () => controller.abort());
    tab.inFlight = controller;
    const refusal = this.refusal(tab);
    if (refusal) return { outcome: { error: refusal, tests: [] }, scriptsSkipped: false };
    const { outcome, exchange } = await runOutcome(
      () => this.exchange(tab, { allowUnresolved: false, signal: controller.signal, run }),
      "Nothing was sent: you chose not to send a vault secret to the host the pre-request script set.",
    );
    return { outcome, exchange, scriptsSkipped: tab.scriptsSkipped() };
  }

  /** What a script is told of the saved request in the composer, and the collection whose variables it may read and change. */
  private scriptBinding(tab: TabState): Partial<Pick<RequestExecutionSpec, "info" | "collection">> {
    const bound = tab.bound();
    if (!bound) return {};
    const { collectionId } = bound;
    const tree = this.collections.getCollectionTree(collectionId);
    // Where it is now, by name, as history keeps it: the collection, then its folders from the outside in.
    const path = tree
      ? [tree.collection.name, ...folderChain(tree.folders, bound.folderId).map((folder) => folder.name)]
      : [];
    return {
      info: { requestName: bound.name, requestId: bound.meta.id, path },
      collection: {
        variables: () => this.collections.getCollectionTree(collectionId)?.collection.variables ?? [],
        change: (changes) => this.collections.changeCollectionVariables(collectionId, changes),
      },
    };
  }

  /** `draft`, or something it inherits from, has a script. */
  private hasScripts(inherited: Ancestor[], draft: Draft): boolean {
    return [...inherited, draft].some((holder) => scriptsOf(holder).length > 0);
  }

  /** The auth that is sent for `auth` from `tab`: itself, or what the tab's saved request inherits. */
  private sentAuth(auth: AuthConfig, tab: TabState): AuthConfig {
    return sentAuth(auth, this.saved.ancestorsFor(tab.bound()));
  }

  /**
   * The OAuth 2.0 auth the draft is sent with, its own or inherited, and the
   * name its token is kept under (`oauthTokenKey`): made with the variables
   * replaced and no vault secret read, so the name holds none.
   */
  readonly oauth = computed<{ auth: OAuth2Auth; key: string } | null>(() =>
    this.oauthOf(this.draft().auth, this.tabs.active()),
  );

  private oauthOf(own: AuthConfig, tab: TabState): { auth: OAuth2Auth; key: string } | null {
    return oauthOf(own, this.saved.ancestorsFor(tab.bound()), this.scopesOf(tab));
  }

  /**
   * Gets a token for the draft's OAuth 2.0 auth because the user asked
   * (P4.7): the auth's variables and vault secrets are read as a send reads
   * them, and a variable without a value stops it. Throws an `OAuthError` or
   * a `SendBlockedError` whose message says why there is no token.
   */
  async getOAuthToken(): Promise<void> {
    const oauth = this.oauth();
    if (!oauth) return;
    // The open tab's, read once: another may be open by the time the vault has been read.
    const scopes = this.scopes();
    const probe = new VariableResolver(scopes);
    resolveAuth(oauth.auth, (text) => probe.resolve(text));
    const secrets = probe.lockedSecrets.size
      ? await this.readSecrets([...probe.lockedSecrets], "Getting the token")
      : new Map<string, string>();
    const resolver = new VariableResolver(scopes, (id) => secrets.get(id));
    const auth = resolveAuth(oauth.auth, (text) => resolver.resolve(text));
    if (resolver.unresolved.size)
      throw new OAuthError(
        `${[...resolver.unresolved].map((name) => `{{${name}}}`).join(", ")} ${resolver.unresolved.size === 1 ? "has" : "have"} no value. No token was asked for.`,
      );
    await this.oauthTokens.get(auth, oauth.key);
  }

  /** Why this method cannot be sent, or "" when it can. */
  private methodError(method: string, tab: TabState): string {
    if (!method) {
      return "Type a method, such as GET.";
    }
    if (!isHttpMethod(method)) {
      return `"${method}" is not an HTTP method. A method is one word of at most 32 characters: letters, digits and !#$%&'*+-.^_\`|~.`;
    }
    if (FORBIDDEN_METHODS.includes(method) && this.router.first(this.routeOf(tab)) !== "bridge") {
      return `A browser cannot send a ${method} request. Set this request's route to Local Bridge, in its Network tab.`;
    }
    return "";
  }

  /** Sends the open tab's request again as a reconnect of its event stream: with the last id the stream gave, as `Last-Event-ID`. */
  reconnect(): Promise<boolean> {
    const lastEventId = [...this.tabs.active().streamEvents()].reverse().find((event) => event.id)?.id;
    return this.send(lastEventId === undefined ? {} : { lastEventId });
  }

  /** Gives up on the request in flight. The send then ends with "cancelled" instead of a response. */
  cancel(): void {
    this.tabs.active().inFlight?.abort();
  }

  /**
   * Copies the draft as a cURL command, with its body in every mode: a
   * file is named, not read. Credentials are masked unless the user asks
   * for them. A vault secret is never read for this: its `{{$secret.…}}`
   * reference stays as written. Resolves to what the screen says of it (U-050).
   */
  async copyAsCurl(options: RedactOptions = {}): Promise<string> {
    const source = this.exportSource();
    if (!source) return "";
    if (!(await writeToClipboard(buildCurl(redactExport(source, options))))) return NOT_COPIED;
    return copyNote("cURL", source, options, buildCurl);
  }

  /**
   * Copies the draft as code for `target`, masked as the cURL command is,
   * and says so as `format`. The generators are fetched the first time code is asked for.
   */
  async copyAsCode(target: CodeTarget, format: string): Promise<string> {
    const source = this.exportSource();
    if (!source) return "";
    const { generateCode } = await import("@wayfarer/core/codegen");
    const write = (request: ExportRequest) => generateCode(target, request);
    if (!(await writeToClipboard(write(redactExport(source))))) return NOT_COPIED;
    return copyNote(format, source, {}, write);
  }

  /** The draft as it would be built now, for an export: nothing is read from the vault or from a file. */
  private exportSource(): ExportSource | null {
    const endpoint = this.draft().url;
    if (!endpoint) return null;
    const content = this.snapshot();
    const resolver = new VariableResolver(this.scopes());
    try {
      const body = exportBody(content.body, content.method, (text) => resolver.resolve(text));
      // The type the body's mode implies, as a send adds it. A multipart form has none: its sender writes the boundary.
      const contentType =
        body.mode === "none" || body.mode === "multipart" || (body.mode === "raw" && !body.text)
          ? undefined
          : bodyContentType(content.body);
      const tab = this.tabs.active();
      const built = assemble(content, contentType ? { data: "", contentType } : undefined, resolver, {
        ancestors: this.saved.ancestorsFor(tab.bound()),
        lastEventId: tab.lastEventId,
      });
      return {
        method: built.method,
        url: built.url,
        headers: built.headers,
        body,
        ...(content.settings.tlsInsecure && { insecure: true }),
        secrets: built.secrets,
        credentials: built.credentials,
      };
    } catch (error) {
      if (!(error instanceof VariableNestingError)) throw error;
      this.endpointError.set(error.message);
      return null;
    }
  }

  refreshVariablePreview(): void {
    const environmentId = this.environments.activeEnvironment()?.meta.id;
    const scopes = this.scopes();
    const { url: endpoint, headers } = this.draft();
    const body = bodyTexts(this.draft().body);
    // The auth the request is sent with, its own or the one it inherits (U-130): its variables have chips too.
    const auth = authTexts(effectiveAuth(this.draft().auth, this.saved.ancestors()).auth);
    // The variables' values are part of it: editing a value must refresh a
    // preview computed before the edit.
    const fingerprint = JSON.stringify({ endpoint, headers, body, auth, environmentId, scopes });
    const tab = this.tabs.active();
    if (fingerprint === tab.previewFingerprint) {
      return;
    }
    tab.previewFingerprint = fingerprint;
    const tokens = new VariableResolver(scopes)
      .tokens({ url: endpoint, headers, body, auth })
      .map((token) => (token.source === "environment" ? { ...token, environmentId } : token));
    this.variableTokens.set(tokens);
    this.missingVariableKeys.set(tokens.filter((token) => token.source === "missing").map((token) => token.key));
  }

  /**
   * Invoked by RequestExecutor *after* the pre-request script has run:
   * {{var}} resolution has to reflect any pm.environment.set() the script
   * just made, so it reads a fresh variable context.
   */
  private buildRequestForExecution(
    tab: TabState,
    content: RequestContent,
    allowUnresolved: boolean,
    composed?: Composed,
    renewToken = false,
  ): BuiltRequest | Promise<BuiltRequest> {
    const built = buildRequest(content, {
      // Read at each use: a pre-request script, or a vault unlock, may have come between.
      scopes: () => this.scopesOf(tab),
      ancestors: this.saved.ancestorsFor(tab.bound()),
      readSecrets: (ids) => this.readSecrets(ids, `Sending ${tab.bound() ? `"${tab.bound()?.name}"` : "this request"}`),
      readFile: (ref) => this.fileOf(ref),
      blockUnresolved: this.settings.blockUnresolved() && !allowUnresolved,
      ...(composed && { composed }),
      askHost: (from, to) =>
        this.confirm.confirm({
          title: "Send to a different host?",
          message: composed?.accepted
            ? `A script of this run changed where "${tab.bound()?.name ?? "this request"}" goes: from ${from} to ${to}. The request uses a vault secret or an OAuth 2.0 token, which would be sent there. Allowed, every later request of this run may send to ${to} without asking.`
            : `The pre-request script changed where this request goes: from ${from} to ${to}. The request uses a vault secret or an OAuth 2.0 token, which would be sent there.`,
          // The act says what one click allows (U-069): in a run, the host for the rest of the run.
          acceptLabel: composed?.accepted ? `Send to ${to} for this run` : `Send to ${to}`,
          rejectLabel: "Do not send",
        }),
      oauthToken: (auth, key, renew) => this.oauthTokens.tokenFor(auth, key, { renew, signal: tab.inFlight?.signal }),
      renewToken,
      ...(tab.lastEventId !== undefined && { lastEventId: tab.lastEventId }),
    });
    return built instanceof Promise
      ? built.then((request) => this.recordForExport(tab, request, content))
      : this.recordForExport(tab, built, content);
  }

  /**
   * The request built again with a renewed OAuth 2.0 token, for the one more
   * send a 401 gets when the auth asks for it. `null` when the auth does not,
   * or when no token could be had: the 401 is then the response.
   */
  private async withRenewedToken(
    tab: TabState,
    content: RequestContent,
    allowUnresolved: boolean,
  ): Promise<BuiltRequest | null> {
    const auth = this.sentAuth(content.auth, tab);
    if (auth.type !== "oauth2" || !auth.retryOn401) return null;
    try {
      return await this.buildRequestForExecution(tab, content, allowUnresolved, undefined, true);
    } catch (error) {
      if (!(error instanceof SendBlockedError)) throw error;
      return null;
    }
  }

  private recordForExport(tab: TabState, request: BuiltRequest, content: RequestContent): BuiltRequest {
    const id = newId();
    tab.responseExportContext.set({
      id,
      method: request.method,
      url: request.url,
      headers: Object.fromEntries(request.headers),
      body: textOf(request.body),
      exportBody: sentExportBody(request.body, content.body),
      secrets: request.secrets,
      credentials: request.credentials,
      // The send's own request, not the open tab's: the setting may have changed since.
      ...(content.settings.tlsInsecure && { insecure: true }),
    });
    tab.draft.update((draft) => ({ ...draft, responseId: id }));
    return request;
  }

  /** "Sending "Get pet" needs token and apiKey from the vault.": what the unlock dialog says asked for it (U-143). */
  private async unlockReasonFor(ids: string[], act: string): Promise<string> {
    const names = (await this.vault.listSecrets()).filter((doc) => ids.includes(doc.id)).map((doc) => doc.name);
    const listed = names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
    return `${act} needs ${listed || "a secret"} from the vault.`;
  }

  /**
   * The plaintext of the secrets a request refers to. A locked vault asks
   * for the passphrase first; when the user closes that dialog, nothing is
   * sent (plan D4). A secret the vault does not have is left out: its
   * reference then stays in the request, and the wire check refuses it.
   */
  private async readSecrets(ids: string[], act: string): Promise<Map<string, string>> {
    if (!this.vault.isUnlocked() && !(await this.vault.ensureUnlocked(await this.unlockReasonFor(ids, act)))) {
      throw new SendBlockedError(
        "This request uses a vault secret and the vault is locked. Unlock it to send. Nothing was sent.",
      );
    }
    const secrets = new Map<string, string>();
    for (const id of ids) {
      const plaintext = await this.vault.readSecret(id);
      if (plaintext !== null) secrets.set(id, plaintext);
    }
    return secrets;
  }

  private async fileOf(ref: FileRef): Promise<Blob> {
    const file = await this.files.read(ref.fileId);
    if (!file) {
      throw new SendBlockedError(`The file "${ref.fileName}" is not stored in this browser. Choose it again.`);
    }
    return file;
  }

  /** What the Events tab shows of a response that was an event stream (P5.6), and what there is to say of it. */
  private applyStream(tab: TabState, result: RequestExecutionResult): void {
    const { response } = result;
    if (!/^text\/event-stream\b/i.test(response.contentType ?? "")) return;
    const notes: string[] = [];
    if (!response.stream) {
      // The route gave the body whole (the Local Bridge relays a response when it has ended): its events are read from it now.
      const events = parseEventStream(response.dataText || response.errorText);
      tab.streamEvents.set(events.slice(-SHOWN_EVENTS));
      tab.streamCount.set(events.length);
      if (result.history.route === "bridge")
        notes.push(
          "Sent through the Local Bridge, which relays a response when it has ended: these events arrived together, and a stream that does not end is not shown.",
        );
    }
    if (response.stream?.stopped) notes.push("You stopped the stream.");
    if (response.stream?.truncated) notes.push("The Body tab holds the first megabyte of the stream.");
    if (tab.streamCount() > tab.streamEvents().length)
      notes.push(`The list holds the newest ${tab.streamEvents().length} of ${tab.streamCount()} events.`);
    tab.streamNote.set(notes.join(" "));
    if (tab.streamCount()) tab.responseTab.set("events");
  }

  private applyExecutionResponse(tab: TabState, response: RequestExecutionResponse): void {
    tab.responseIsError.set(response.isError);
    tab.responseStatusCode.set(response.statusCode);
    tab.responseStatusText.set(response.statusText);
    tab.responseBodyIsJson.set(response.bodyIsJson);
    tab.responseHeadersView.set(response.headersView);
    tab.responseContentLength.set(response.contentLength);
    tab.responseBinary.set(response.binary ?? null);
    tab.responseRedirectedTo.set(response.redirectedTo);
    tab.responseRedirects.set(response.redirects);
    tab.responseTlsInsecure.set(response.tlsInsecure === true);
    tab.responseRoute.set(response.route ?? null);
    tab.responseContentType.set(response.contentType ?? "");
    tab.responseHeadersLimited.set(response.headersLimited ?? false);
    tab.responseData.set(response.dataText);
    tab.responseError.set(response.errorText);
  }
}
