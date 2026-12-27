---
"@zag-js/react": patch
"@zag-js/preact": patch
---

- Fix a machine reading a stale value when several events arrive before the next render.

- Fix a value set several times before a render losing updates, reporting the same change twice, or not reporting a
  change back to the first value.
