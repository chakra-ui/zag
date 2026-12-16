---
"@zag-js/highlight-word": patch
---

- Fix `highlightWord` with a `query` array highlighting only part of a word when a shorter query is listed first. With
  `query: ["quick", "quickly"]`, the text `quickly` is now highlighted in full instead of as `quick` followed by `ly`.
