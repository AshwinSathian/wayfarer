---
paths:
  - "src/app/components/**"
  - "src/app/shared/shortcuts*.ts"
  - "src/app/shared/empty-state/**"
  - "src/app/services/{jump-keys,environments-store,theme,undo-notice}*.ts"
  - "src/app/state/tab-state.ts"
---

# Shell, palette and settings

- Every action a person can take has a palette command (`paletteCommands`,
  `reachCommands`, the sidebar's `commands()`). A new menu item, pane button or
  drawer action adds one in the same PR, with its group in `paletteGroupOf`, or the
  PR says why not. A command that is only sometimes possible is listed only then.
  Choosing a request opens it and sends nothing.
- A shortcut goes into `src/app/shared/shortcuts.ts`, never into a template as a
  literal: the palette, Settings › Shortcuts and the tests read that list. A jump
  names its palette command's id.
- A single-character key can be turned off and never fires in a field, a menu, a
  list, a dialog or a popover (WCAG 2.1.4). The shell must hear a jump before any
  other listener: do not add a capture listener on `window` earlier than its own.
- A control for the device's state (the route, the vault, the backup, the theme)
  goes into the status bar, named by the words it shows, with a home in Settings,
  since a phone has no status bar. The bar says the route as it is set, never what
  one send did.
- A new setting is a `settings-row` in the pane it belongs to; a new section is an
  entry of `SECTIONS` and a `@case`. The stylesheet is not encapsulated: every rule
  starts at `.settings`.
- An empty place is `<app-empty-state>` with one filled action, its words from
  `empty` in `strings.ts`, and a state in the catalogue. It does not move. The
  sidebar's has no glyph and an outlined button, so that Try an example is the first
  screen's one filled button.
- The environment menu ends with the ways to a new environment and to the
  Environments tab; the toolbar has no Environments button. The globals are the
  first row of that tab's list, not a dialog.
- Setting up the vault uses the same words (`vaultSetup`) wherever it is met.
- Nothing sends on load, and "Try an example" is the one thing that sends an
  example, to the host it named first (C-108).
- The Undo bar stays 10 s (`UNDO_MS`), not 5: time to read the line and
  reach the button, and the bar covers nothing.
