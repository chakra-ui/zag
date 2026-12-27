---
"@zag-js/react": patch
"@zag-js/preact": patch
---

- Fix a value set several times before a render losing updates, reporting the same change twice, or not reporting a
  change back to the first value.
