---
"@zag-js/highlight-word": patch
---

- Fix `highlightWord` highlighting only part of a word when a shorter query that is a prefix of a longer query is listed first. Queries are now matched longest-first.
