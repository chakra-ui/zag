---
"@zag-js/utils": patch
---

- Fix JSON tree entries of a `Map`, `Headers` or `URLSearchParams` sharing the same node value when their keys read the
  same. Saved expanded or selected values for the key and value nodes of these entries no longer match.
