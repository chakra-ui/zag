---
"@zag-js/vue": patch
---

- Run tracked effects after Vue updates the DOM, matching React, Solid and Svelte. Effects that measure the DOM when a
  prop changes, such as the infinite scroll anchor on `count`, now see the new content.
