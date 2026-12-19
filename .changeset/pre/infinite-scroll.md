---
"@zag-js/infinite-scroll": patch
---

- Fix the scroll container lookup when a list grows to overflow its container; it now switches from the page to the
  container on the next count change.
