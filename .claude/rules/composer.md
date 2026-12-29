---
paths:
  - "src/app/state/**"
  - "src/app/components/composer/**"
  - "src/app/components/runner/**"
  - "src/app/components/socket/**"
  - "src/app/services/{request-save,request-executor,script-trust,collection-runner,first-run-walk}*.ts"
  - "packages/core/src/send/strip*.ts"
  - "e2e/{tabs,route-strip,runner}.spec.ts"
---

# Composer

- `WorkspaceStore`'s draft and response, `RequestSave.loadedCollectionRequest`
  and what `ScriptTrust` holds back are the open tab's, `forwarded` to its
  `TabState`. What belongs to one request goes into `TabState`; a signal of a
  root service is shared by every tab. A forwarded signal cannot be bound two
  ways (`[(x)]`): bind and listen.
- A send holds the tab it was started in. From its first step to its last it
  uses that `TabState`, never `tabs.active()`, a forwarded signal, `scopes()` or
  `saved.ancestors()`: the user may have opened another tab by then.
- A second tab of a request is `TabState.copy()`, which keeps the binding and the
  held scripts. A tab made from a draft alone is "typed here", and its scripts
  would run unreviewed.
- `TabsStorage` stores the digests of the scripts that were allowed, not a flag
  that they were. A tab read back, or unbound by `rebind`, holds any script whose
  digest is not there. `rebind` never lifts a hold.
- What should survive a reload goes into `StoredTab` and `TabsStorage.record`.
  The effect that notices a changed tab reads every tab every time (no `some`):
  an effect follows only what its last run read.
- A run's tab is not stored, and nothing may load a request into it
  (`ComposerView.keepUnsaved`). A run sends through `WorkspaceStore.sendForRun`
  and `exchange`; do not give it a sender of its own, or it loses the trust gate,
  the vault, the wire check and C-053's question. It writes nothing to history.
- C-053 compares one send, or one run, with its start. Do not word it as more.
- Row editors change a row's fields in place, so the panel then tells the store
  (`paramsEdited`, `headersEdited`, `edited`), or what is computed from the draft
  goes stale.
- The response goes under the request by the composer's own width (`stacked`,
  `STACK_BELOW_EM`), measured by a `ResizeObserver`: the splitter's code needs to
  know the axis, and a container query cannot tell it.

## The route strip

- It is the one place the app says where a request leaves from (`stripView`,
  `addressProblem`). A new thing a request says about itself goes into
  `StripInput`, not a row of its own.
- It names a request's secrets without reading the vault. After a send they are
  "sent, masked", never "not sent" (C-101).
- A choice of route is Auto, From this page or Local Bridge. The stored value
  stays `direct`, and a record's headline (`recordHeadline`) is said, never stored.
- A reply of any status is a whole path; only no response is a broken one, told
  by shape and not hue.
- No `container-type` on it: in Firefox a select's list was then never "stable".
- `addressProblem` and `isCurlCommand` decide "is this a command". Do not add a
  second test for it.
- The first-run walk starts only from "Try an example", never from an ordinary
  send: every e2e test sends from a new profile. It is never a dialog and never
  moves focus.
