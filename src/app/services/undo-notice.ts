import { Injectable, signal } from "@angular/core";
import { recordDiagnostic } from "./diagnostics";

/** How long an Undo is offered: long enough to read the line and reach the button (WCAG 2.2.1 lets it be extended). */
export const UNDO_MS = 10_000;

/** What an Undo does: it puts back what went, and may give a way to focus that, once it is drawn again. */
export type UndoAction = () => Promise<(() => void) | void>;

interface Offer {
  message: string;
  undo: UndoAction;
}

/**
 * The one Undo the app offers at a time (U-080): what was just deleted, said in the shell's status region with an
 * Undo button for `UNDO_MS`. The bar goes then, but the delete stays undoable until the next one or the end of the
 * session, by ⌘Z or Ctrl+Z outside a field and by the palette's command. A newer delete takes the place of the last;
 * what it replaces can no longer be undone.
 */
@Injectable({ providedIn: "root" })
export class UndoNotice {
  /** What the bar shows: the last offer, for `UNDO_MS`. */
  readonly current = signal<Offer | null>(null);
  /** What can be undone: the last offer, until it is undone, dismissed or replaced. */
  readonly last = signal<Offer | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  offer(message: string, undo: UndoAction): void {
    clearTimeout(this.timer);
    this.current.set({ message, undo });
    this.last.set({ message, undo });
    this.timer = setTimeout(() => this.current.set(null), UNDO_MS);
  }

  /** Keeps the Undo while the pointer or focus is on it (WCAG 2.2.1): it goes when they leave. */
  hold(held: boolean): void {
    clearTimeout(this.timer);
    if (!held && this.current()) this.timer = setTimeout(() => this.current.set(null), UNDO_MS);
  }

  /** Puts back what went; gives the way to focus it, when its offer gave one. */
  async undo(): Promise<(() => void) | undefined> {
    const last = this.last();
    if (!last) return undefined;
    clearTimeout(this.timer);
    this.current.set(null);
    this.last.set(null);
    try {
      return (await last.undo()) ?? undefined;
    } catch (error) {
      recordDiagnostic(error, "undo");
      // Nothing was put back: the Undo stays, to be tried again.
      this.offer(last.message, last.undo);
      return undefined;
    }
  }

  /** The bar's Dismiss: the line goes, and so does the Undo. */
  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
    this.last.set(null);
  }
}
