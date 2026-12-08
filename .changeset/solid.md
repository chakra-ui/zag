---
"@zag-js/solid": patch
---

- Fix `mergeProps` re-creating children passed through it on each machine update, which lost focus and DOM state.
- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it.
