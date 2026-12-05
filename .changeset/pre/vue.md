---
"@zag-js/vue": patch
---

- Fix inline styles set by machines, like the positioner's `z-index`, being cleared on re-render.

- Fix `useSyncExternalStore` ignoring `getServerSnapshot` when rendering on the server.
