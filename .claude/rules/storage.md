---
paths:
  - "src/app/data/**"
  - "src/app/services/**"
  - "src/app/state/tabs-storage*.ts"
  - "src/app/components/collections/**"
  - "docs/storage.md"
---

# Storage

- One shape of the data, `DB_VERSION` 3 (maintainer, 2026-10-19). The one upgrade
  adds the three stores a version 2 database lacks and moves no data. A changed
  store or index would not reach a browser that has the database: ask the
  maintainer before making one.
- Do not open the database without its version: that makes an empty version 1.
- Await nothing but the database inside a transaction. A `Blob` is read and a
  digest computed before it is opened.
- A file is stored as bytes and a type, not a `Blob`: WebKit did not save one.
  Call `sweepFiles` in any transaction that removes or rewrites requests.
- Change variables with `changeEnvironment` and its like (a list of sets and
  removals), not by writing back a copy of the rows: another tab may have stored
  newer ones.
- A write that does not go through `commitOrRollback` calls `IdbCore.announce`
  itself. A store that keeps what it read listens with `onChangeElsewhere`.
- A service injects the repositories it uses and `IdbCore`; there is no facade
  over them.
- When storage is unavailable or was reset elsewhere, the shell's banners say so.
  Never fall back silently.
- A delete of stored things asks nothing: it returns what it removed and
  `UndoNotice` offers it back. A confirm is for what cannot be put back (Clear
  history, Reset all data, a vault secret).
