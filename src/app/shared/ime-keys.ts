/**
 * Enter and Escape that commit or cancel an input method's composition (Japanese, Chinese, Korean) belong to the input
 * method, not to the app: without this, the Enter that picks a word sent the request, ran a palette command or ended a
 * rename. Chromium and Firefox mark that keydown `isComposing`; Safari sends it after `compositionend`, unmarked, with
 * the legacy key code 229. Read first, on the window in the capture phase, so no listener of the app hears it. The
 * browser's own handling (the input method, a field's text) is not prevented, and Monaco reads its keys itself.
 */
export function holdImeKeys(target: Window = window): void {
  target.addEventListener("keydown", (event) => holdImeKey(event), { capture: true });
}

export function holdImeKey(event: KeyboardEvent): void {
  if (event.key !== "Enter" && event.key !== "Escape") return;
  // keyCode is the one sign Safari gives (UI Events, "keyCode 229"); there is no newer field for it.
  if (!event.isComposing && event.keyCode !== 229) return;
  if (event.target instanceof Element && event.target.closest(".monaco-editor")) return;
  event.stopImmediatePropagation();
}
