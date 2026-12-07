---
"@zag-js/i18n-utils": patch
---

- Fix `formatTime` returning a time for malformed strings like `12:30:abc`, `12::30` or `1e1:30`. They now return
  `null`.
