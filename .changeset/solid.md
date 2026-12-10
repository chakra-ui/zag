---
"@zag-js/solid": patch
---

- Fix `mergeProps` re-creating children passed through it on each machine update, which lost focus and DOM state.
- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it.
- Fix `mergeProps` dropping a `class` array or object, which Solid 2 accepts. Strings are still joined into one string.
- Fix `mergeProps` breaking after `Object.defineProperty` or `Object.freeze` is called on its result. Redefinitions are
  ignored like writes, and freezing throws instead.
