import { SHORTCUTS } from "../../shared/shortcuts";
import { isCurlCommand } from "@wayfarer/core";
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, viewChild } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { UiButton } from "../../ui/button";
import { UiInput } from "../../ui/input";
import { UiSpinner } from "../../ui/spinner";
import { MenuTrigger } from "@angular/aria/menu";
import { UiTooltip } from "../../ui/tooltip";
import { HTTP_METHODS } from "@wayfarer/core";
import { RequestSave } from "../../services/request-save";
import { SocketClient } from "../../services/socket-client";
import { Tabs } from "../../state/tabs";
import { Icon } from "../../shared/icon/icon";
import { UiMenu } from "../../ui/menu";
import { UiMenuItem } from "../../ui/menu-item";
import { WorkspaceStore } from "../../state/workspace-store";
import { ComposerView } from "./composer-view";
import { transientNote } from "../../shared/http/transient-note";

/** The method and address bar with Copy as cURL, Save and Send. A new request is a new tab (docs/design/ia.md). */
@Component({
  selector: "app-address-row",
  imports: [FormsModule, Icon, UiButton, UiInput, UiSpinner, MenuTrigger, UiMenu, UiTooltip],
  templateUrl: "./address-row.html",
  styleUrl: "./address-row.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressRow {
  protected readonly store = inject(WorkspaceStore);
  protected readonly view = inject(ComposerView);
  protected readonly socket = inject(SocketClient);
  private readonly tabs = inject(Tabs);
  protected readonly socketStatus = computed(() => this.tabs.active().socket.status());
  private readonly requestSave = inject(RequestSave);

  readonly send = output<void>();
  protected readonly shortcuts = SHORTCUTS;

  private readonly urlInput = viewChild<ElementRef<HTMLInputElement>>("urlInput");
  private readonly sendButton = viewChild<ElementRef<HTMLButtonElement>>("sendButton");

  protected readonly methodItems: UiMenuItem[] = HTTP_METHODS.map((method) => ({
    label: method,
    command: () => this.view.onRequestMethodChange(method),
  }));
  /** Credentials are masked unless asked for; a vault secret's reference stays as written. The code is masked as the first cURL item is (P4.6 a). */
  protected readonly curlItems: UiMenuItem[] = [
    { label: "Copy as cURL", command: () => this.copied(this.store.copyAsCurl()) },
    {
      label: "Copy as JavaScript (fetch)",
      command: () => this.copied(this.store.copyAsCode("fetch", "JavaScript (fetch)")),
    },
    {
      label: "Copy as Python (requests)",
      command: () => this.copied(this.store.copyAsCode("python-requests", "Python (requests)")),
    },
    { label: "Copy as HTTPie", command: () => this.copied(this.store.copyAsCode("httpie", "HTTPie")) },
    // Apart from the masked copies, after a line: one slip no longer copies every token (U-016, W-38).
    { separator: true },
    {
      label: "Copy as cURL with credentials",
      command: () => this.copied(this.store.copyAsCurl({ credentials: true })),
    },
  ];
  /** What the last copy did, under the row for a few seconds (U-050). */
  protected readonly copyStatus = transientNote();
  protected readonly loadedCollectionRequest = this.requestSave.loadedCollectionRequest;
  protected readonly savingRequest = this.requestSave.savingRequest;

  /**
   * The field itself is upper-cased, with the caret kept where it was. The
   * draft alone would not do it: typing "patch" over "PATCH" leaves the
   * draft unchanged, so nothing would be written back to the field.
   */
  protected onMethodInput(input: HTMLInputElement): void {
    const caret = input.selectionStart;
    input.value = input.value.toUpperCase();
    input.setSelectionRange(caret, caret);
    this.view.onRequestMethodChange(input.value);
  }

  /** A cURL command pasted into the address becomes the request it describes (P4.5). Any other text is pasted as it is. */
  protected onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData("text/plain") ?? "";
    if (!isCurlCommand(text)) return;
    event.preventDefault();
    void this.view.pasteCurl(text);
  }

  /** Enter in the address sends, as in Postman, Insomnia and Hoppscotch (an input method's Enter never gets here: holdImeKeys). */
  protected onEnter(event: Event): void {
    if (!this.store.draft().url || this.store.loadingState()) return;
    event.preventDefault();
    this.send.emit();
  }

  focusSend(): void {
    this.sendButton()?.nativeElement.focus();
  }

  focusUrl(): void {
    const el = this.urlInput()?.nativeElement;
    if (!el) {
      return;
    }
    // A script's scroll is not CSS: reduced motion is asked here (docs/design/motion.md).
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" });
    el.focus();
  }

  /** The palette's Copy as…: the same items as the menu, by their place in it (cURL, fetch, requests, HTTPie). */
  copyAs(index: number): void {
    const item = this.curlItems[index];
    if (item && "command" in item) item.command();
  }

  private copied(note: Promise<string>): void {
    void note.then((text) => {
      if (text) this.copyStatus.show(text);
    });
  }

  /**
   * Send, or Stop while a send is on its way: one button of one width, so focus stays on it and nothing beside it
   * moves (D5-e). The second click of a double click is not a Stop (U-091): a double click sent and then stopped
   * what it sent.
   */
  protected sendOrStop(event: MouseEvent): void {
    if (!this.store.loadingState()) this.send.emit();
    else if (event.detail <= 1) this.store.cancel();
  }

  /** While it saves, Save keeps focus (U-068): it is aria-disabled, not disabled, and a second press does nothing. */
  protected async save(): Promise<void> {
    if (this.savingRequest()) return;
    await this.requestSave.save(this.store.snapshot(), this.store.scriptsAllowed());
  }
}
