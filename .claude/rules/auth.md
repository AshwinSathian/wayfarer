---
paths:
  - "packages/core/src/auth/**"
  - "packages/core/src/send/build*.ts"
  - "src/app/services/oauth-tokens*.ts"
  - "src/app/components/composer/*auth*"
  - "src/sw.ts"
  - "public/oauth/**"
  - "e2e/{oauth,aws-sigv4}.spec.ts"
---

# Auth

- A new auth type goes into `AuthConfig`, `AUTH_TYPES`, `emptyAuth`, the
  validator, `resolveAuth`, `credentialsOf`, the redactor, the Auth editor, the
  Postman importer and exporter and the Insomnia and OpenAPI importers. A field
  left out of `resolveAuth` is never read from the vault (F81).
- AWS Signature is applied last, in `buildRequest`'s `sign`; nothing may change
  the request after it. Its hashes are WebCrypto's: `@noble/hashes` there added
  11.5 kB to the first bundle, also from a lazy file.
- An OAuth token is not in `AuthConfig`. It is a vault secret when the vault is
  unlocked and otherwise in the tab's memory; nothing else stores one. Its name
  (`oauthTokenKey`) is made without reading the vault, so it holds no secret.
- A token is fetched by a send or by Get token, never by a copy or an export. It
  goes into `BuiltRequest.secrets`, not `.credentials`: it is masked also in an
  export "with credentials", and a script is shown the mask.
- A client's secret in a Basic header is form-encoded first (RFC 6749), so
  `containsSecretPlaceholder` reads Basic credentials percent-decoded as well.
- `OAuthTokens.tokenFor` reads the vault itself and waits for it. Left to the
  effect that follows an unlock, a send that had just unlocked it asked for a new
  token.
- The sign-in answers on the `BroadcastChannel` `wayfarer:oauth`, and only an
  answer with the `state` made for it is taken. No `window.opener`; COOP stays
  `same-origin`. The callback page imports nothing of the app.
- The redirect URI has no `.html`: Workers answers the name with its extension
  with a 307 that may drop the query.
- The service worker leaves `oauth/` under its scope to the network. An HTML page
  that is not the app goes there or gets the same rule: any other HTML answer to
  a navigation is stored as the app's shell.
