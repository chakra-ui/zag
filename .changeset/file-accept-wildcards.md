---
"@zag-js/file-utils": patch
---

- Fix `accept` handling for wildcard MIME types: allow `*/*` to match any file type, and preserve non-hardcoded wildcard
  groups like `application/*` and `font/*` when building the accept attribute.
