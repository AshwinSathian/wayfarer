---
paths:
  - "src/**/*.css"
  - "src/app/**/*.html"
  - "src/app/components/**"
  - "src/app/ui/**"
  - "src/app/app.ts"
  - "src/index.html"
  - "public/theme.js"
  - "packages/tokens/**"
  - "packages/site/src/**/*.{css,astro}"
  - "scripts/{contrast,glossary,input-fonts,hover-gated}.test.mjs"
---

# Styling and layout

`npm run test:scripts` holds the token rules: sizes and breakpoints, motion,
colours, contrast, hues, which files may name the route's hue and success's green,
and a face for each text field. When it fails, read the comment above the test.
The maintainer decided on 2026-11-24 that styling and layout may be overturned,
except the accessibility and build gates.

## Tokens and colour

- Tokens are `packages/tokens/*.tokens.json`; `npm run gen:tokens` writes the
  stylesheets and `tokens.ts`. Labels, boundaries, state fills and hues are solved
  from a contrast target (`com.wayfarer.derive`): change the target, not the colour.
- Chrome and actions are ink. Hue means protocol (a method, a status), plus the
  route's hue on the strip's line, the mark and the selected row's mark. No button,
  tab, field or fill takes the route's hue; Send stays ink; links are ink and
  underlined. Green is a status, never the app's own state ("Connected", "Saved").
- Colour is never the only cue. A method has its glyph (`ui-method-glyph`), a
  status its code; a state that would be colour alone gets the `warning` icon.
- A status or method colour used as text is its `-text` token.
- Working text is 13 px, captions 12, prose and dialogs 14. Bricolage Grotesque
  (`font-display`) is for headlines at 18 px or more, never working text
  (maintainer, 2026-11-09).
- What a user typed, or a server sent or will read, is monospace; a name, prose, a
  passphrase or a number is not. The mono face is never under 13 px, where its 0
  and O run together.
- Nothing loops but a loading skeleton and the route strip's segment. A script that
  moves something (`scrollIntoView`) asks `prefers-reduced-motion` itself. No
  `!important` on a class's transition: it beats the reduced-motion rule.

## Tailwind

- No preflight, and the utilities are imported outside any `@layer` on purpose:
  source order decides between them and the design system. Keep both, and the
  `box-sizing` reset in `src/styles.css`.
- A token whose name is Tailwind's own (`--radius-md`) needs no `@theme` entry and
  gets none: the token wins, and the entry would be dead.

## Focus

- No focus ring from a pointer or the keyboard, in the app or on the site
  (maintainer, 2026-11-09). What is focused still shows (C-097): an inset 2 px edge
  of ink, a field's own edge, or a row's fill. Do not add an outline back, except
  in forced colours, which take a `box-shadow` away. A new kind of control draws
  its own focus or joins the rule in `src/styles.css`.
- Forced colours take backgrounds away too: a state shown only by one needs another
  mark there.

## Layout

- Nothing is wider than the window from 320 px up. A flex child that holds wide
  content needs `min-w-0`. When a breakpoint changes, add its width to
  `layout.spec.ts`.
- A window breakpoint (`sm:`, `md:`) does not know how wide a panel is: beside the
  pinned sidebar a 1,200 px window leaves the composer 391 px. A row that must not
  crush a field wraps by its own room (`flex-wrap` and a `flex-basis`).
- `sidebarOverlay` (below 75 em, or 64 em when pinned) and `isMobile` (below 48 em)
  are separate on purpose, both from `App.updateViewportFlags`. Read a width with
  `matchMedia`, in em, not `innerWidth`: WebKit's two disagree by the scrollbar.
- `public/theme.js` and `Theme` (`theme.ts`) hold the same rule: change both.
