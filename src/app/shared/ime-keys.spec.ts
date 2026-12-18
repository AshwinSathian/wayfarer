import { afterEach, describe, expect, it } from "vitest";
import { holdImeKey } from "./ime-keys";

describe("holdImeKey", () => {
  const field = document.createElement("input");
  let heard: string[] = [];
  const listen = (event: KeyboardEvent): void => void heard.push(event.key);
  document.body.append(field);
  window.addEventListener("keydown", holdImeKey, { capture: true });
  field.addEventListener("keydown", listen);

  afterEach(() => (heard = []));

  const press = (init: KeyboardEventInit): void =>
    void field.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));

  it("keeps Enter and Escape from the app while an input method composes (Chromium, Firefox)", () => {
    press({ key: "Enter", isComposing: true });
    press({ key: "Escape", isComposing: true });
    expect(heard).toEqual([]);
  });

  it("keeps Safari's committing Enter, sent after compositionend with key code 229", () => {
    press({ key: "Enter", keyCode: 229 });
    expect(heard).toEqual([]);
  });

  it("passes a plain Enter and Escape, and other keys while composing", () => {
    press({ key: "Enter" });
    press({ key: "Escape" });
    press({ key: "a", isComposing: true });
    expect(heard).toEqual(["Enter", "Escape", "a"]);
  });

  it("leaves Monaco's keys to Monaco", () => {
    const editor = document.createElement("div");
    editor.className = "monaco-editor";
    const area = document.createElement("textarea");
    editor.append(area);
    document.body.append(editor);
    area.addEventListener("keydown", listen);
    area.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Enter", isComposing: true }));
    expect(heard).toEqual(["Enter"]);
    editor.remove();
  });
});
