---
paths:
  - "src/app/components/{response-viewer,past-requests,failure-panel,exchange-record,har-export}/**"
  - "src/app/state/{exchange-view,tab-state}.ts"
  - "packages/core/src/send/**"
  - "packages/core/src/view/**"
  - "e2e/{sent,history,history-log,failures,timings,no-response}.spec.ts"
---

# Response, history and failures

- The pane's parts draw one `ExchangeView` and nothing else: `liveExchange` from
  the tab that made the send (never `tabs.active()`), or `recordedExchange` from
  a history entry.
- The Sent tab and the diff read only the history entry, which `exchange` made
  after the redactor. They take no `BuiltRequest`, live response, open tab or
  vault: a part that shows more than the entry holds is a leak. A live response
  is compared as the entry its send wrote (`TabState.historyKey`). Keep both in
  the scan of `e2e/secrets-wire.spec.ts`.
- A secret in the Sent tab is "masked", never "not sent": it went out as its value.
- History has no phases and no test results, and the views say "not recorded".
  Adding a field to it changes stored data, which waits for the maintainer.
- `SendTimings` is the scripts' times; the Timings tab's phases are the
  browser's or the bridge's.
- The parts on a pane's `<div>` are attribute components
  (`div[appResponseBody]`), so that `.response-body-pane > div` and
  `no-movement.spec.ts` still find that div.
- History's drawer uses a `<pre>`, never Monaco. Escape closes the rail before
  the drawer, so focus goes into the rail when it opens.
- A new search token goes into `parseFilter`, `FILTER_HELP` and claim C-117.
- A new failure goes into `failureClass`, its words into `failures`
  (`strings.ts`) and a test into `e2e/failures.spec.ts`. A page cannot tell a
  refused connection, an unknown name and a missing CORS header apart: they are
  one class, and its action is the Local Bridge, which can.
- A `blob:` for the page to show takes its type from the fixed list in
  `responseViews` or `application/octet-stream`, never from the server: opened on
  its own, a `blob:` is a document of the app's origin. Revoke it when the
  response changes.
