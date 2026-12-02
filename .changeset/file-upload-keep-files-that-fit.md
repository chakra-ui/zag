---
"@zag-js/file-upload": patch
---

- Keep the files that fit when a drop or selection exceeds `maxFiles`, and reject only the rest with `TOO_MANY_FILES`.
  Previously the whole batch was rejected.
