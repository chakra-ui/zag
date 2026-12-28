---
"@zag-js/vue": patch
---

- Fix tracked effects running before Vue updates the DOM, so effects that measure it when a prop changes no longer read
  the old layout.
