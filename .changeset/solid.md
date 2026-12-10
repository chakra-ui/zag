---
"@zag-js/solid": patch
---

- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.

- Fix `mergeProps` re-creating children passed through it on each machine update, which lost focus and DOM state.

- Fix `mergeProps` dropping a `class` array or object, which Solid 2 accepts.

- Fix `mergeProps` breaking after `Object.defineProperty` or `Object.freeze` is called on its result.

- Fix stopping a machine on unmount reporting `REACTIVE_WRITE_IN_OWNED_SCOPE` in Solid 2.0.5 and later when an exit
  effect or action sets context.
