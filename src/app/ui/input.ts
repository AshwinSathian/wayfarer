import { Directive, HostAttributeToken, inject } from "@angular/core";

/**
 * A text field (D3.3k): the platform's `<input>` or `<textarea>` with none
 * of the browser's look, drawn by `input.css`. The element is the box: width
 * and flex utilities go on it.
 *
 *   <input uiInput class="font-mono w-full" placeholder="value" />
 *   <textarea uiInput class="font-mono w-full" rows="3"></textarea>
 *
 * `field-inline` is the short field of a tree row's rename; `address-field`
 * and `method-field` are the halves of the address bar, which draws their box.
 * Focus, the keys, `disabled` and the value are the element's own. A text
 * area grows with its text (`field-sizing`), so its `rows` are its least
 * height: `--ui-rows` hands them to `input.css`.
 *
 * A monospace field holds text a server reads (an address, a header, a variable), so
 * it tells the browser not to complete, capitalise, correct or spell-check
 * it, unless the template chose otherwise (the method's `characters`).
 */
@Directive({
  selector: "input[uiInput], textarea[uiInput]",
  host: {
    class: "ui-input",
    "[style.--ui-rows]": "rows",
    "[attr.autocomplete]": "mono ? (autocomplete ?? 'off') : autocomplete",
    "[attr.autocapitalize]": "mono ? (autocapitalize ?? 'off') : autocapitalize",
    "[attr.autocorrect]": "mono ? (autocorrect ?? 'off') : autocorrect",
    "[attr.spellcheck]": "mono ? (spellcheck ?? 'false') : spellcheck",
  },
})
export class UiInput {
  protected readonly rows = attribute("rows");
  protected readonly autocomplete = attribute("autocomplete");
  protected readonly autocapitalize = attribute("autocapitalize");
  protected readonly autocorrect = attribute("autocorrect");
  protected readonly spellcheck = attribute("spellcheck");
  protected readonly mono = /\b(font-mono|type-mono-[\w-]+)\b/.test(attribute("class") ?? "");
}

function attribute(name: string): string | null {
  return inject(new HostAttributeToken(name), { optional: true });
}
