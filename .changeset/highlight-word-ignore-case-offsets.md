---
"@zag-js/highlight-word": patch
---

- Fix `highlightWord` highlighting the wrong characters with `ignoreCase` when lowercasing the text changes its length,
  like `İ`.

- Fix `highlightWord` splitting the text in two for an empty query with `exactMatch`.
