---
paths:
  - "packages/core/src/scripting/**"
  - "packages/core/src/send/**"
  - "packages/core/test/pm-compat/**"
  - "packages/core/test/fixtures/postman-legacy*"
  - "src/app/shared/scripts/**"
  - "src/app/components/script-editor/**"
  - "src/app/services/{script-trust,collections-store,request-save}*.ts"
  - "src/app/data/collections-repository.ts"
  - "e2e/{scripts,script-trust,script-redirect,sandbox-escape}.spec.ts"
  - "scripts/{build-vm-libs,gen-compat-doc,golden}.mjs"
  - "docs/{postman-compatibility,scripts}.md"
---

# Scripts

## The sandbox

- A user's script is run by QuickJS (WebAssembly), never by the browser. The CSP
  has `'wasm-unsafe-eval'` for the engine and gains nothing else for it.
- The sandbox is an allow-list. A new global goes into `vm-bootstrap.ts` and into
  the list in `host.spec.ts`.
- The host object is an argument of the bootstrap, never on the VM's global. A
  host function takes and returns strings, numbers and booleans and checks each
  type itself: a script can replace `String` or `JSON`. No handle of a script's
  object is read by the host; write it out as text in the VM. What a library
  needs of a browser is an argument of its wrapper too.
- A new `require` library needs the maintainer's approval, then an entry in
  `scripts/build-vm-libs.mjs`, in `LOADERS` and in knip's `ignoreDependencies`.
- Newman is the reference for Postman's legacy sandbox but not a dependency: its
  tree fails `npm audit`. `npm run golden` fetches a pinned one. Do not add
  `newman`, `postman-runtime` or `postman-sandbox` to a `package.json`.
- The engine and its worker stay out of the first bundle: only `ScriptSandbox`'s
  `new Worker(...)` names them.
- A worker runs one script at a time, and none after `result.limit` is set: the
  engine may be unusable.
- Whatever loads the engine passes it `scriptMemory()`: `setMemoryLimit` does not
  hold in WebAssembly (F66). Raising `SCRIPT_LIMITS.stackBytes` changes nothing
  where the browser's own stack ends first.
- The worker imports the `.wasm` by its path under `node_modules`. By package name
  the production build works and scripts fail in development. `vitest.config.mts`
  has the workarounds the unit-test server needs; do not "fix" the worker for them.
- A test of a limit allocates in pieces and puts the deadline far away, so that
  the limit under test is met first on a slow machine.
- A new or changed part of `pm` changes its row in
  `packages/core/test/pm-compat/cases.ts`, then `npm run gen:compat`.

## What a script is given

- Order: the pre-request scripts (the collection's, each folder's, the
  request's), their changes stored, the request built, only then the vault read,
  the send, the post-response scripts. A pre-request script that ends in an error
  stops the send; a failed `pm.test` does not.
- `ScriptTrust.check` is given the same list of inherited scripts that runs.
- A script is never handed a vault secret's plaintext, in a variable or in
  `pm.request`. Keep it so when adding to what it is given.
- `pm.sendRequest` goes out through the page's `TransportRouter`, after
  `containsSecretPlaceholder`; nothing else makes a request for a script. That
  check does not keep secrets from scripts, and the docs must not say so: an
  approved script can change a request that is built with its secrets.
  `ScriptTrust` is the control.
- A script's write to a variable goes through `applyChanges`, which marks it
  `keepSecret`, so that a stored secret reference is never replaced by text. A
  protected variable's new value is encrypted into its secret; a locked vault
  refuses with a console line and does not prompt.

## Trust

- `CollectionsStore.approveScripts` has three callers: the review dialog, a save
  of a request whose scripts were already allowed, and a save of a collection's
  or folder's settings (`saveInherited`) on the same condition. Anything else that
  writes requests writes them unapproved, and a collection it creates or replaces
  gets `{ trusted: false }`.
- A digest is computed before a transaction is opened: WebCrypto is asynchronous,
  and the transaction would close.
- The review shows every script in full in the page. Do not hold the Trust button
  back until the end is scrolled to: a keyboard user gets a disabled button with
  no reason.
