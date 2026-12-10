---
"@zag-js/vue": patch
---

- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.

- Fix inline styles set by machines, like the positioner's `z-index`, being cleared on re-render.

- Fix `useSyncExternalStore` ignoring `getServerSnapshot` when rendering on the server.
