---
"@zag-js/utils": patch
---

- Fix entries of a `Map`, `Headers`, `FormData` or `URLSearchParams` in a JSON tree taking over another entry's node
  value when one is deleted or moved.
