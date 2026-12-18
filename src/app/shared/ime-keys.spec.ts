import { afterEach, describe, expect, it } from "vitest";
import { holdImeKeys } from "./ime-keys";

describe("holdImeKeys", () => {
  const field = document.createElement("input");
  let heard: string[] = [];
  const listen = (event: KeyboardEvent): void => void heard.push(event.key);
  document.body.append(field);
  holdImeKeys(window);
  field.addEventListener("keydown", listen);

  afterEach(() => (heard = []));

  const press = (init: KeyboardEventInit, target: Element = field): void =>
    void target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));
  const endComposition = (): void =>
    void field.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));

  it("keeps Enter and Escape from the app while an input method composes (Chromium, Firefox)", () => {
    press({ key: "Enter", isComposing: true });
    press({ key: "Escape", isComposing: true });
    expect(heard).toEqual([]);
  });

  it("keeps Safari's committing Enter, sent just after compositionend with key code 229", () => {
    endComposition();
    press({ key: "Enter", keyCode: 229 });
    expect(heard).toEqual([]);
  });

  it("passes a key code 229 Enter with no composition just ended, as Android's keyboards send it", () => {
    press({ key: "Enter", keyCode: 229 });
    endComposition();
    press({ key: "a", keyCode: 229 });
    press({ key: "Enter", keyCode: 229 });
    expect(heard).toEqual(["Enter", "a", "Enter"]);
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
    press({ key: "Enter", isComposing: true }, area);
    expect(heard).toEqual(["Enter"]);
    editor.remove();
  });
});
