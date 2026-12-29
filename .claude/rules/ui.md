---
paths:
  - "src/app/ui/**"
  - "src/app/components/**"
  - "src/app/shared/**"
  - "src/app/catalogue/**"
  - "src/app/app.{ts,html}"
  - "e2e/catalogue.spec.ts"
---

# Widgets

Angular Material is gone and does not come back (maintainer, 2026-10-19). A new
widget is an Angular Aria pattern or a platform element in `src/app/ui`, with its
states in the catalogue (`src/app/catalogue/catalogue.ts`, at `/app/?catalogue`
under `ng serve`) and a keyboard test in `e2e/catalogue.spec.ts`. Nothing may look
like a native element (maintainer, 2026-10-20). The CDK stays: overlay, a11y, drag.

The comment at the top of each file in `src/app/ui` has the widget's markup and
what it does that Aria or the browser does not. Read it before using or changing
the widget; each of those points has a test, and none is dead code. "As
Material's" there is the look it was matched to, not a rule to follow Material.

## The platform

- A modal dialog makes the rest of the page inert, the CDK's overlay container
  too. A popup inside one is drawn in it: `usePopover: 'inline'`, or
  `{ type: 'parent', element }` at the pointer.
- Angular makes a dialog's projected content with the page, open or not. An
  editor, or anything heavy, goes inside `@if` of the open state, and the footer
  outside it. A composer pane with an editor is `@defer (when ...)` its tab is
  first chosen.
- Escape and Close ask the owner, which sets the state. An owner that must move
  focus in the task that asked calls `show()` and `close()` itself.
- Mark where a dialog's focus starts with `cdkFocusInitial`; the linter refuses
  `autofocus`.
- `Confirm`'s title is a question naming what goes, and its button says the act
  ("Clear history"). There is no "Proceed".
- No element has a `title`: use `uiTooltip`, on the focusable element. An icon that
  only explains is `<span class="info-tip" tabindex="0" role="img">`.
- A disabled button takes no pointer: the tooltip that says why goes on a wrapper
  (`curl-btn-wrap`).
- A picker is `ui-file`, or a button that clicks a hidden
  `<input type="file">`. No place draws its own "No file chosen".
- A form field's label is above it in `ds-form-label`, one pattern everywhere. Two
  controls in a row each have their own.
- A checkbox whose `<label>` holds more than its name takes its name from
  `aria-label`.
- `src/app/ui` styles that belong to a directive are imported by `src/styles.css`.
- A component's host is `display: inline`: give a panel the layout classes its root
  `<div>` would have (`class="block space-y-6"`).

## Angular Aria

- Name a `ui-select` with `aria-label` or `aria-labelledby` on a `<span>`: a
  `<label for>` cannot. Bound, write `[attr.aria-labelledby]`.
- `[preserveContent]="true"` on every `ngTabPanel` and `ngAccordionPanel` whose
  content must stay mounted; it is false by default, whatever Angular's guide says.
- Put a pane under the same `@if` as its tab: Aria hides a panel only when its tab
  is not chosen, so one without a tab is shown. A rule for a shown pane reads
  `:not([inert])`.
- To hold one accordion section open, bind `[expanded]` on each trigger. Do not use
  `multiExpandable="false"`: it closes the others first and sends their
  `expandedChange(false)` before the new one's `true`. A section that must not
  close is opened again with the trigger's `expand()`: its binding has not changed.
- A menu trigger that can be disabled needs `[softDisabled]="false"`: `[disabled]`
  is Aria's input there and writes no attribute.
- Aria's menu trigger stops Escape on its button, also with the menu closed, and
  its tree stops every key it handles. What must hear those keys listens in the
  capture phase.
- `level()` read in a tree row's own binding throws at first render.
- A tab's count goes in `<app-tab-mark>`, a slot that is always there, so that the
  tab does not change its width. No dot, no second shape.
