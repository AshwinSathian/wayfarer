---
paths:
  - "security/**"
  - "packages/site/public/_headers"
  - "src/index.html"
  - "src/app/shared/security/**"
  - "src/app/components/response-viewer/**"
  - "src/app/components/secrets/**"
  - "src/app/services/secrets-vault*.ts"
  - "packages/core/src/{vault,redact,variables,view,ai}/**"
  - "public/**"
---

# Security

The invariants that hold everywhere are in the root `CLAUDE.md`;
`docs/threat-model.md` says what each protects against.

- The CSP is `security/csp.json` (the app), `csp-site.json` and `csp-docs.json`,
  each directive's reason beside it; `npm run gen:csp` writes them. No
  `'unsafe-eval'`, no third-party origin.
- `frame-ancestors` is `'self'`, not `'none'`: WebKit applies it to the HTML
  preview's `blob:` frame.
- HSTS in `_headers` is for this host only: no `includeSubDomains`, no `preload`.
- An HTML response goes to `HtmlPreview`: a `blob:` in an `<iframe sandbox>` with
  no `allow-*` token.
- The redactor also looks for what a URL's own setters make of a value
  (`urlForms`: a backslash in a path becomes a slash, a tab is dropped).
- The vault uses the passphrase exactly as typed, with PBKDF2-SHA-256 at 600,000
  iterations (C-004). Do not add an interim envelope format: changing it, or the
  count, is a stored-data change for the maintainer.
- Reset all data removes everything the app stored, every `wayfarer:` key of
  `localStorage` included.
