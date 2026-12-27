---
"@zag-js/file-utils": patch
"@zag-js/file-upload": patch
---

- Fix `accept` ignoring `application/*` and `font/*` in a list, and rejecting every file for `*/*`.
- Fix `accept` letting in files of an unknown type when it has a blank entry, like a trailing comma.
