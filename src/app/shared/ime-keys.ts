/**
 * Enter and Escape that commit or cancel an input method's composition (Japanese, Chinese, Korean) belong to the input
 * method, not to the app: without this, the Enter that picks a word sent the request, ran a palette command or ended a
 * rename. Chromium and Firefox mark that keydown `isComposing`. Safari sends it just after `compositionend`, unmarked,
 * with the legacy key code 229; Android's keyboards send 229 for ordinary keys too, so 229 counts only straight after a
 * composition ended. Read first, on the window in the capture phase, so no listener of the app hears it. The browser's
 * own handling (the input method, a field's text) is not prevented, and Monaco reads its keys itself.
 */
export function holdImeKeys(target: Window = window): void {
  let justComposed = false;
  target.addEventListener("compositionend", () => (justComposed = true), { capture: true });
  target.addEventListener(
    "keydown",
    (event) => {
      holdImeKey(event, justComposed);
      justComposed = false;
    },
    { capture: true },
  );
}

/** `justComposed`: a composition ended since the last keydown. */
export function holdImeKey(event: KeyboardEvent, justComposed: boolean): void {
  if (event.key !== "Enter" && event.key !== "Escape") return;
  if (!event.isComposing && !(justComposed && event.keyCode === 229)) return;
  if (event.target instanceof Element && event.target.closest(".monaco-editor")) return;
  event.stopImmediatePropagation();
}
