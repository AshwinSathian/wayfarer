import { NgTemplateOutlet } from "@angular/common";
import {
  afterNextRender,
  computed,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { SHORTCUTS, keysOf, matches } from "../../shared/shortcuts";
import { Tab, TabContent, TabPanel, Tabs as AriaTabs } from "@angular/aria/tabs";
import { RequestDoc } from "../../models/collections";
import {
  PastRequest,
  empty,
  firstRun as firstRunStrings,
  recordHeadline,
  type AddressProblem,
  type FailureAction,
} from "@wayfarer/core";
import { RequestSave } from "../../services/request-save";
import { ImportPipeline } from "../../services/import-pipeline";
import { Icon } from "../../shared/icon/icon";
import { WorkspaceStore } from "../../state/workspace-store";
import type { RunTarget } from "../../state/run-state";
import { Tabs } from "../../state/tabs";
import { PaneLayout } from "../../services/pane-layout";
import { Splitter } from "../../ui/splitter";
import { UiButton } from "../../ui/button";
import { UiTabList } from "../../ui/tabs";
import { RunView } from "../runner/run-view";
import { SocketView } from "../socket/socket-view";
import { SocketClient } from "../../services/socket-client";
import { ResponseViewer } from "../response-viewer/response-viewer";
import { AddressRow } from "./address-row";
import { BrowserNotes } from "./browser-notes";
import { RequestWarnings, warningsText } from "./request-warnings";
import { AuthPanel } from "./auth-panel";
import { BodyPanel } from "./body-panel";
import { ComposerSections } from "./composer-sections";
import { ComposerView } from "./composer-view";
import { HeadersPanel } from "./headers-panel";
import { ParamsPanel } from "./params-panel";
import { SaveAsDialog } from "./save-as-dialog";
import { EnvironmentsManager } from "../environments/environments-manager";
import { HolderSettings } from "../collections/holder-settings";
import { SecretsVault } from "../../services/secrets-vault";
import { ScriptsPanel } from "./scripts-panel";
import { TabMark } from "./tab-mark";
import { TabStrip } from "./tab-strip";
import { EmptyState } from "../../shared/empty-state/empty-state";
import { FirstRunWalk } from "../../services/first-run-walk";
import { FirstRunWalkPanel } from "./first-run-walk";
import { RouteStrip } from "./route-strip";
import { VariableChips } from "./variable-chips";

import { AiDrafted } from "../ai-draft/ai-drafted";
import { AiSettings } from "../../services/ai-settings";
import { ModelCalls } from "../../services/model-calls";
import type { HolderTarget } from "../../state/tab-state";

/**
 * Below this width the response goes under the request. 62 em, not 64: a 1,440 px window beside the pinned sidebar
 * leaves the composer 1,024 px, and U-003's split there must not flip on a scrollbar or a rounding. A 1,024 px
 * window leaves it 960 px, and stacks.
 */
const STACK_BELOW_EM = 62;
/**
 * Below this width of the composer the route strip is its host and one button (S4a). Its own box decides, as the
 * stacking does: beside the pinned sidebar a 1,200 px window leaves it 391 px.
 */
const COMPACT_BELOW_EM = 34;
const STACKED_SIZES: readonly [number, number] = [32, 68];
const STACKED_MIN: readonly [number, number] = [20, 30];
const BESIDE_MIN: readonly [number, number] = [28, 22];

/**
 * The request composer: the address row, one panel per part of the request,
 * and the response beside or below them. The request itself is the draft in
 * `WorkspaceStore`; `ComposerView` holds which panel is open.
 */

/** A public API that allows any origin, for a first request (JSONPlaceholder). */
const EXAMPLE_URL = "https://jsonplaceholder.typicode.com/todos/1";
@Component({
  selector: "app-composer",
  imports: [
    EnvironmentsManager,
    HolderSettings,
    Icon,
    UiButton,
    ComposerSections,
    AriaTabs,
    Tab,
    TabContent,
    TabPanel,
    UiTabList,
    Splitter,
    ResponseViewer,
    AddressRow,
    BrowserNotes,
    RequestWarnings,
    RouteStrip,
    EmptyState,
    FirstRunWalkPanel,
    VariableChips,
    ParamsPanel,
    HeadersPanel,
    BodyPanel,
    AuthPanel,
    ScriptsPanel,
    NgTemplateOutlet,
    SaveAsDialog,
    TabStrip,
    RunView,
    SocketView,
    AiDrafted,
    TabMark,
  ],
  providers: [ComposerView],
  // The request tabs' container: their list is in the strip, the open one's panel here.
  hostDirectives: [AriaTabs],
  templateUrl: "./composer.html",
  styleUrl: "./composer.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Composer {
  protected readonly store = inject(WorkspaceStore);
  protected readonly view = inject(ComposerView);
  protected readonly empty = empty;
  /** Said before the click: "Try an example" sends one request to this host, from this page. */
  protected readonly exampleNote = `Try an example sends ${firstRunStrings.example} from this page.`;
  private readonly requestSave = inject(RequestSave);
  private readonly firstWalk = inject(FirstRunWalk);
  protected readonly importPipeline = inject(ImportPipeline);
  protected readonly ai = inject(AiSettings);
  protected readonly modelCalls = inject(ModelCalls);

  readonly newRequest = output<void>();
  /** A run asked for the Local Bridge's settings (U-014): the shell holds Settings. */
  readonly openBridge = output<void>();
  /** A failed send's "Raise the timeout": the request timeout is in Settings, which the shell holds. */
  readonly openSettings = output<void>();

  /**
   * Threaded down from App via AppShell — the same signal that drives the
   * collections sidebar's drawer, so the composer/response layout has
   * exactly one source of truth for the breakpoint.
   */
  readonly isMobile = input(false);

  private readonly layout = inject(PaneLayout);
  /** The composer's own box is narrower than `STACK_BELOW_EM`: the window's width does not say it (L-6, L-7). */
  private readonly narrow = signal(false);
  /** The composer's own box is narrower than `COMPACT_BELOW_EM`: the route strip folds. */
  protected readonly compact = signal(false);
  /** The response under the request: chosen in Settings, or by the room the two have. */
  protected readonly stacked = computed(() => {
    const choice = this.layout.choice();
    return choice === "room" ? this.narrow() : choice === "under";
  });
  /**
   * The split until one is chosen (U-003). From 1,440 px the response gets the larger part: beside the pinned
   * sidebar it was 432 px to the composer's 530. Below that the composer keeps it, so its six tabs fit. Stacked,
   * the request takes at most two fifths of the height and the response keeps at least 30%.
   */
  private readonly wideSplit: readonly [number, number] = matchMedia("(min-width: 90em)").matches ? [45, 55] : [55, 45];
  protected readonly split = computed(() =>
    this.stacked()
      ? { key: "wayfarer:composer-split-stacked", sizes: STACKED_SIZES, min: STACKED_MIN }
      : { key: "wayfarer:composer-split", sizes: this.wideSplit, min: BESIDE_MIN },
  );

  /** Not there while the open tab is a run's. */
  private readonly addressRow = viewChild(AddressRow);
  private readonly injector = inject(Injector);
  protected readonly tabs = inject(Tabs);
  protected readonly socket = inject(SocketClient);
  private readonly vault = inject(SecretsVault);

  /** The Environments tab asks for the vault: the shell's unlock dialog answers. */
  protected unlockVault(): void {
    void this.vault.ensureUnlocked();
  }
  private readonly tabStrip = viewChild.required(TabStrip);

  /** What the live regions above the request say (U-075). */
  protected readonly warningsText = computed(() => warningsText(this.store.browserLimits()));
  /** "Sending…", then the record's first line (D4.11, D4.12). */
  protected readonly announcement = computed(() => {
    if (this.store.loadingState()) return "Sending…";
    const record = this.store.responseRecord();
    return record ? recordHeadline(record) : "";
  });
  protected readonly pasteNotesText = computed(() => {
    const notes = this.store.pasteNotes();
    return notes.length ? `From the pasted cURL command: ${notes.join(" ")}` : "";
  });
  /** Send's keys, in the reader's system's own (voice.md): ⌘↵ on a Mac, Ctrl+Enter elsewhere. */
  protected readonly sendKeys = keysOf(SHORTCUTS.send);
  constructor() {
    // In the capture phase, before Monaco: in an editor Ctrl+Enter would insert a line, and the keys send from
    // anywhere in the page, as the palette's do (docs/design/ia.md, U-032).
    const keydown = (event: KeyboardEvent) => this.onKeydown(event);
    window.addEventListener("keydown", keydown, true);
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => window.removeEventListener("keydown", keydown, true));

    // The request and the response share the composer's width, and the pinned sidebar or a narrow window take
    // from it: its own box decides, not a media query. In em of the root, as the breakpoints are (U-153).
    const appRef = inject(ApplicationRef);
    const observer = new ResizeObserver(([entry]) => {
      // A box with no width (not in the page) says nothing about the room.
      if (!entry.contentRect.width) return;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const narrow = entry.contentRect.width < STACK_BELOW_EM * rem;
      const compact = entry.contentRect.width < COMPACT_BELOW_EM * rem;
      if (narrow === this.narrow() && compact === this.compact()) return;
      this.narrow.set(narrow);
      this.compact.set(compact);
      // Drawn before this frame is painted: at the next render the first frame showed the other layout.
      appRef.tick();
    });
    observer.observe(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
    destroyRef.onDestroy(() => observer.disconnect());

    // First run (D4.2): an empty request waits for its address, so the caret starts there and typing sends a
    // request with Enter. Not on a phone, where focus would open the keyboard over the page.
    // The row is made with the tab's panel, after the first render: once it is there, this is done.
    const firstRun = effect(() => {
      const row = this.addressRow();
      if (!row) return;
      firstRun.destroy();
      untracked(() => {
        // Not past a dialog that has the keyboard (the vault's, at a reload), or a choice already made.
        if (this.isMobile() || document.activeElement !== document.body || document.querySelector("dialog:modal"))
          return;
        if (this.store.draft().url) return;
        row.focusUrl();
      });
    });
  }

  private onKeydown(event: KeyboardEvent): void {
    const send = matches(event, SHORTCUTS.send);
    if (!send && !matches(event, SHORTCUTS.save)) return;
    // The browser's own Save page is never what is meant here.
    event.preventDefault();
    // A dialog or a drawer over the page has the keyboard.
    if (document.querySelector("dialog:modal")) return;
    event.stopPropagation();
    // As the buttons: nothing without an address; a second press neither cancels nor saves twice.
    if (!this.store.draft().url) return;
    if (!send && !this.requestSave.savingRequest()) void this.saveCurrentRequest();
    if (send && !this.store.loadingState()) void this.sendRequest();
  }

  /** The palette's Copy as…: only a tab that is a request has the row. */
  copyAs(index: number): void {
    this.addressRow()?.copyAs(index);
  }

  focusUrl(): void {
    this.addressRow()?.focusUrl();
  }

  /**
   * First run: one click sends the example, whose host the empty state names beforehand. The address is in the tab
   * and its route strip shows the host and then what the send did, as for any request.
   */
  /**
   * The button goes with the empty state the response replaces, and focus fell to the page (WCAG 2.4.3): it goes to
   * Send, beside the strip the walk explains. Not the address: Escape in a field is the field's, and the walk ends on it.
   */
  tryExample(): void {
    this.store.setUrl(EXAMPLE_URL);
    this.firstWalk.start();
    void this.sendRequest();
    afterNextRender(() => this.addressRow()?.focusSend(), { injector: this.injector });
  }

  /** The route strip's offer for text typed into the address: the cURL command imported (never run), or the method split off. */
  protected takeOffer(offer: NonNullable<AddressProblem["offer"]>): void {
    if (offer.kind === "curl") {
      void this.view.pasteCurl(this.store.draft().url);
      return;
    }
    this.view.onRequestMethodChange(offer.method);
    this.store.setUrl(offer.address);
    this.focusUrl();
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly appRef = inject(ApplicationRef);

  /**
   * The response's "Open Scripts" and "Add a test" (U-202): the request's Scripts, with focus on its tab, or on a
   * phone on its section, past the Response tab. Drawn at once, so that focus goes to what is now there.
   */
  protected openScripts(): void {
    this.view.mobilePane.set("request");
    this.view.onActiveTabChange("scripts");
    this.appRef.tick();
    this.host.querySelector<HTMLElement>(".composer-pane [ngTab][value='scripts'], .scripts-section-header")?.focus();
  }

  /** The one thing a failure panel offers (S4b3). */
  protected onFailureAction(action: FailureAction): void {
    switch (action) {
      case "retry":
        void this.sendRequest();
        return;
      case "bridge":
        void this.sendRequest({ route: "bridge" });
        return;
      case "bridge-settings":
        this.openBridge.emit();
        return;
      case "timeout":
        this.openSettings.emit();
        return;
      case "request-settings":
        this.view.mobilePane.set("request");
        this.view.onActiveTabChange("settings");
        this.appRef.tick();
        this.host.querySelector<HTMLElement>(".composer-pane [ngTab][value='settings']")?.focus();
        return;
    }
  }

  loadPastRequest(request: PastRequest): void {
    this.view.loadPastRequest(request);
  }

  loadCollectionRequest(doc: RequestDoc): void {
    this.view.loadCollectionRequest(doc);
  }

  openRun(target: RunTarget): void {
    this.view.openRun(target);
  }

  openEnvironments(): void {
    this.view.openEnvironments();
  }

  openHolder(target: HolderTarget, variable?: string): void {
    this.view.openHolder(target, variable);
  }

  newTab(): void {
    this.tabStrip().open();
  }

  duplicateTab(): void {
    this.tabStrip().duplicate();
  }

  closeTab(): Promise<void> {
    return this.tabStrip().close();
  }

  /** Every send of the composer: Send, Send anyway (`allowUnresolved`) and the Local Bridge's offer after a failed one. */
  async sendRequest(options: Parameters<WorkspaceStore["send"]>[0] = {}): Promise<void> {
    // A run's tab and the Environments tab have no request to send or to save: the palette's commands do nothing there.
    if (this.tabs.active().document) return;
    // An address of a WebSocket is connected to, not sent (P5.7).
    if (this.socket.isSocket()) return this.socket.connect();
    // On a phone the response is a pane of its own (U-028): a send shows it.
    this.view.mobilePane.set("response");
    if (await this.store.send(options)) this.newRequest.emit();
  }

  /** Reconnect of an event stream: a send like any other, with the last event's id. */
  async reconnect(): Promise<void> {
    if (await this.store.reconnect()) this.newRequest.emit();
  }

  async saveCurrentRequest(): Promise<void> {
    if (this.tabs.active().document) return;
    await this.requestSave.save(this.store.snapshot(), this.store.scriptsAllowed());
  }
}
