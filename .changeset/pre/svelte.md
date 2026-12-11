---
"@zag-js/svelte": patch
---

- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.

- Fix a stale value and a `derived_inert` warning when a machine reads a prop or `id` computed from a `$derived` after
  the component unmounts.

- Fix the `portal` action blurring a focused element inside the portalled node whenever its options update.

- Fix events sent before the machine starts being dropped. They now run once it starts.
