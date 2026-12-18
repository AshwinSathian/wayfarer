import { Injectable, computed, inject, signal } from "@angular/core";
import {
  ImportError,
  openShareLink,
  parseShareFragment,
  readImportText,
  type EnvironmentDoc,
  type Imported,
  type ShareFragment,
  type ValidationIssue,
} from "@wayfarer/core";
import { ImportRefused, ImportWorkerClient } from "../shared/import/import-worker-client";
import { CollectionsStore } from "./collections-store";
import { Diagnostics, recordDiagnostic } from "./diagnostics";
import { EnvironmentsStore } from "./environments-store";
import { UndoNotice } from "./undo-notice";
import type { Removed } from "../data/removed";

/** An environment of the file, and what storing it does: a new one, or one that replaces the environment of that name. */
export interface EnvironmentImportEntry {
  doc: EnvironmentDoc;
  action: "merge" | "replace";
  targetId?: string | null;
}

/**
 * The one road by which a file reaches the stores (plan P4.1): read, map
 * and validate (in the worker), report, confirm, write. Nothing is stored
 * until `confirm`; `close` stores nothing.
 */
@Injectable({ providedIn: "root" })
export class ImportPipeline {
  private readonly collections = inject(CollectionsStore);
  private readonly environments = inject(EnvironmentsStore);
  private readonly worker = inject(ImportWorkerClient);
  private readonly undo = inject(UndoNotice);
  private readonly diagnostics = inject(Diagnostics);

  readonly dialogVisible = signal(false);
  readonly fileName = signal("");
  /** What the report names at the start of a sentence: a file's name in quotes, or a paste or a link said in words. */
  readonly source = computed(() => {
    const name = this.fileName();
    return name === SHARED_LINK || name === PASTED_COMMAND ? name[0].toUpperCase() + name.slice(1) : `"${name}"`;
  });
  /** The worker has the file. */
  readonly reading = signal(false);
  /** Why the file cannot be imported. */
  readonly refused = signal<{ message: string; issues: ValidationIssue[] } | null>(null);
  /** The file in the app's model, with its report: what `confirm` will store. */
  readonly imported = signal<Imported | null>(null);
  readonly duplicateAsNew = signal(false);
  readonly environmentEntries = signal<EnvironmentImportEntry[]>([]);
  readonly storing = signal(false);
  /** The dialog is open for a cURL command or a shared link to be pasted into it: no file was picked. */
  readonly pasting = signal<"curl" | "link" | null>(null);
  /** The text in that box. */
  readonly pasted = signal("");

  /** A shared link that waits for its code (T1.3): the dialog asks for it. */
  readonly link = signal<ShareFragment | null>(null);
  /** Why the code typed did not open the link. */
  readonly codeRefused = signal("");
  readonly opening = signal(false);

  /**
   * The collection a link's Import added (receive.md, "Done"): the shell moves focus to its row. One value a link, and
   * a new object each time, so the same id added twice is noticed twice.
   */
  readonly addedFromLink = signal<{ id: string } | null>(null);

  /**
   * The first collection a file's Import added (S5c): the shell opens its first request, so the import ends on a
   * request to send, not on a closed dialog. A new object each time. A link's Import does not set it: it moves focus
   * to the collection's row (`addedFromLink`).
   */
  readonly addedFirst = signal<{ id: string } | null>(null);

  private text = "";
  private afterConfirm: ((ids: string[]) => Promise<void>) | undefined;
  /** Counts each `close`: an open, a read or a store that began before one does not show its result after it. */
  private opened = 0;

  /**
   * A shared link's fragment (T1.3, `receive.md`): read, and opened at once when the code is in it, else the dialog
   * asks for the code. What it holds is untrusted: it is a file's text from here on, through the worker and the report.
   */
  async openLink(hash: string): Promise<void> {
    this.close();
    let fragment: ShareFragment;
    try {
      fragment = parseShareFragment(hash);
    } catch (error) {
      if (!(error instanceof ImportError)) throw error;
      this.fileName.set(SHARED_LINK);
      this.refused.set({ message: error.message, issues: [] });
      this.dialogVisible.set(true);
      return;
    }
    this.link.set(fragment);
    this.dialogVisible.set(true);
    if (fragment.code) await this.openWithCode("");
  }

  /**
   * A link pasted as text (receive.md, "Entry points"): a whole address of any origin, from its first `#`, or the
   * fragment alone. It is only read, as an opened link's fragment is: the page goes nowhere and nothing is fetched.
   */
  openPastedLink(text: string): Promise<void> {
    const pasted = text.trim();
    return this.openLink(pasted.slice(Math.max(pasted.indexOf("#"), 0)));
  }

  /** The code typed (or the link's own) opens the link; its text is then staged as a file's is. */
  async openWithCode(code: string): Promise<void> {
    const link = this.link();
    if (!link) return;
    const opened = this.opened;
    this.opening.set(true);
    this.codeRefused.set("");
    try {
      const text = await openShareLink(link, code);
      if (opened !== this.opened) return;
      this.link.set(null);
      await this.stage(SHARED_LINK, text);
    } catch (error) {
      if (!(error instanceof ImportError)) throw error;
      if (opened !== this.opened) return;
      if (link.code) {
        // The link's own code failed: the link itself is wrong, and there is no code to type.
        this.link.set(null);
        this.fileName.set(SHARED_LINK);
        this.refused.set({ message: error.message, issues: [] });
      } else {
        this.codeRefused.set(error.message);
      }
    } finally {
      this.opening.set(false);
    }
  }

  /** A file was chosen in a file input. The input is cleared, so the same file can be chosen again. */
  async pick(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (file) await this.stage(file.name, await readImportText(file));
  }

  /**
   * Opens the dialog with a box for a cURL command (its Import reads it with `stage`, like a file), or for a shared
   * link that came as text (its Open reads it with `openPastedLink`).
   */
  openPaste(kind: "curl" | "link" = "curl"): void {
    this.close();
    this.pasting.set(kind);
    this.dialogVisible.set(true);
  }

  /**
   * Maps and checks a file's text, and opens the report. `afterConfirm` runs once the collections are stored, with their
   * ids, unless the import was made a copy under new ids: a folder takes its base there (T2.4).
   */
  async stage(fileName: string, text: string, afterConfirm?: (ids: string[]) => Promise<void>): Promise<void> {
    this.pasting.set(null);
    this.afterConfirm = afterConfirm;
    this.text = text;
    this.fileName.set(fileName);
    this.duplicateAsNew.set(false);
    this.dialogVisible.set(true);
    await this.read();
  }

  /** A Wayfarer collection as a copy under new ids: the file is mapped again. */
  async toggleDuplicateAsNew(value: boolean): Promise<void> {
    this.duplicateAsNew.set(value);
    await this.read();
  }

  setEntryAction(index: number, action: "merge" | "replace"): void {
    const current = this.environmentEntries()[index];
    if (!current || (action === "replace" && !current.targetId)) return;
    this.environmentEntries.update((entries) =>
      entries.map((entry, i) => (i === index ? { ...current, action } : entry)),
    );
  }

  /**
   * Stores what the report showed: each collection in a transaction of its own, scripts unapproved (D6). Gives the ids
   * of the collections it stored, for a review of their scripts to name.
   */
  async confirm(): Promise<string[]> {
    const imported = this.imported();
    if (!imported || this.refused()) {
      this.close();
      return [];
    }
    // What the report showed, held: a Cancel or another report while this stores does not change what it stores or says.
    const opened = this.opened;
    const name = this.fileName();
    const duplicateAsNew = this.duplicateAsNew();
    const entries = this.environmentEntries();
    const afterConfirm = this.afterConfirm;
    this.storing.set(true);
    // What the import adds, and what it replaced as it was: its Undo, as a delete in the tree has (U-161).
    const added: string[] = [];
    const names: string[] = [];
    const replaced: Removed[] = [];
    const offerUndo = (message: string) => this.undo.offer(message, () => this.collections.undoImport(added, replaced));
    try {
      for (const { payload } of imported.collections) {
        const stored = await this.collections.importCollection(payload, {
          duplicateAsNew,
          replaced: (removed) => replaced.push(removed),
        });
        if (stored) {
          added.push(stored.meta.id);
          names.push(stored.name);
        }
      }
      await this.storeEnvironments(entries);
    } catch (error) {
      recordDiagnostic(error, "import: could not store");
      const stored = added.length ? ` ${added.length} of ${imported.collections.length} collections were stored.` : "";
      if (opened === this.opened)
        this.refused.set({
          message: `Wayfarer could not store everything this file holds.${stored} Settings › Diagnostics has the details.`,
          issues: [],
        });
      if (added.length && !entries.length) offerUndo(`Imported part of ${name}.`);
      return added;
    } finally {
      this.storing.set(false);
    }
    if (afterConfirm && added.length && !duplicateAsNew) await afterConfirm(added);
    // A link holds one collection: it is said by its name, as receive.md's "Added {collection}." has it.
    const fromLink = name === SHARED_LINK && added.length === 1;
    // Its environments replace the ones of the same name here, or are added as new ones: an Undo of the collections alone
    // would say more than it does.
    const environments = entries.length;
    if (opened === this.opened) this.close();
    if (added.length && !environments) offerUndo(fromLink ? `Added ${names[0]}.` : `Imported ${name}.`);
    if (fromLink) this.addedFromLink.set({ id: added[0] });
    else if (added.length) this.addedFirst.set({ id: added[0] });
    return added;
  }

  close(): void {
    this.opened += 1;
    this.dialogVisible.set(false);
    this.link.set(null);
    this.codeRefused.set("");
    this.pasting.set(null);
    this.pasted.set("");
    this.refused.set(null);
    this.imported.set(null);
    this.environmentEntries.set([]);
    this.duplicateAsNew.set(false);
    this.fileName.set("");
    this.text = "";
    this.afterConfirm = undefined;
  }

  private async read(): Promise<void> {
    const opened = this.opened;
    this.reading.set(true);
    this.refused.set(null);
    // C-035's stall in Firefox (e2e/FLAKES.md): a read still waiting for the worker after 5 s says so.
    const watch = setTimeout(() => recordDiagnostic("the import worker has not answered after 5 s", "import"), 5_000);
    try {
      const imported = await this.worker.run(this.text, { duplicateAsNew: this.duplicateAsNew() });
      if (opened !== this.opened) return;
      this.imported.set(imported);
      this.environmentEntries.set(this.entriesOf(imported.environments));
    } catch (error) {
      if (opened !== this.opened) return;
      this.imported.set(null);
      this.environmentEntries.set([]);
      if (error instanceof ImportRefused) {
        this.refused.set({ message: error.message, issues: error.issues });
      } else {
        this.diagnostics.record(error, "import: the worker failed");
        this.refused.set({
          message:
            "The file was not imported: reading it stopped with an error. Settings › Diagnostics has the details.",
          issues: [],
        });
      }
    } finally {
      clearTimeout(watch);
      if (opened === this.opened) this.reading.set(false);
    }
  }

  /** Each environment of the file against the one of the same name here, if there is one. */
  private entriesOf(environments: EnvironmentDoc[]): EnvironmentImportEntry[] {
    const existing = this.environments.environments();
    return environments.map((doc) => {
      const target = existing.find((env) => env.name === doc.name);
      return { doc, action: target ? "replace" : "merge", targetId: target?.id ?? target?.meta.id ?? null };
    });
  }

  private async storeEnvironments(entries: EnvironmentImportEntry[]): Promise<void> {
    const usedNames = new Set(this.environments.environments().map((env) => env.name));
    for (const entry of entries) {
      const { name, description, vars } = entry.doc;
      if (entry.action === "replace" && entry.targetId) {
        await this.environments.updateEnvironment(entry.targetId, { name, description, vars });
        usedNames.add(name);
      } else {
        await this.environments.createEnvironment({ name: uniqueName(name, usedNames), description, vars });
      }
    }
  }
}

/** What the report calls a link's content: it has no file name. */
const SHARED_LINK = "the shared link";
/** What the report calls a command pasted into the import dialog. */
export const PASTED_COMMAND = "the pasted command";

/** `name`, or `name (2)` and so on when it is taken; the name given is then taken too. */
function uniqueName(name: string, used: Set<string>): string {
  let candidate = name;
  for (let counter = 2; used.has(candidate); counter += 1) candidate = `${name} (${counter})`;
  used.add(candidate);
  return candidate;
}
