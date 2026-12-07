---
"@zag-js/date-picker": patch
---

- Fix text typed into an empty date picker input being cleared in Svelte when the input re-renders, for example when
  `invalid` changes.
