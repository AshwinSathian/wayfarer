---
paths:
  - "src/app/shared/monaco/**"
  - "src/app/components/{json-editor,script-editor}/**"
  - "**/*monaco*"
  - "src/styles.css"
  - "angular.json"
  - "tsconfig.spec.json"
---

# Monaco

- Import it only in `monaco-loader.ts`, from `monaco-editor/editor` and
  `monaco-editor/{features,languages}/...`. Never `monaco-editor/esm/...`, and
  never the root, which bundles every language.
- Every feature is registered before the first editor (`features/register.all`).
  Do not go back to single ones: one registered after an editor exists throws
  (F71).
- A new language needs its register import, a worker wrapper if it has a service,
  and a path mapping to the stub in `tsconfig.spec.json`.
- Do not import its stylesheet from `src/styles.css`: that puts 390 kB on first
  load. The loader links `monaco.css`.
- Its colours are hex in `tokens.ts`, since it cannot read a CSS variable.
