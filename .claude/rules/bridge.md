---
paths:
  - "packages/bridge/**"
  - "packages/core/src/transport/**"
  - "src/app/services/{bridge-settings,transport-router}*.ts"
  - "src/app/components/settings/*bridge*"
  - "e2e/bridge*.spec.ts"
---

# Local Bridge

- Keep each of these when changing it: zero dependencies; bound to 127.0.0.1; a
  non-loopback `Host` refused; an allowed `Origin` and the token for `/relay`;
  capped bodies, the response both as received and as decoded; a wrong argument
  refused, never defaulted; pairing's single use and its 60 s lock after three
  wrong codes, the right one included.
- One path relays, `/relay`, with no version number and no capabilities in
  `/health` (maintainer, 2026-10-14). `readPayload` and `parseEnvelope` each
  refuse a field they do not know, which keeps a page and a bridge of different
  versions from misreading each other. Change both sides in one PR.
- `tls` is exactly `{ insecure: true }` or absent, from the request's own
  setting. The red pill stays wherever such a response is shown. A script's
  request and a token request never switch verification off.
- A body is bytes both ways (`bodyB64`), never text.
- It makes no certificate and runs no other program for one (maintainer).
- Its token is never in `localStorage` (F83): a vault secret while the vault is
  unlocked, in memory otherwise.
