---
"@zag-js/svelte": patch
---

- Fix a stale value and a `derived_inert` warning when a machine reads a prop or `id` computed from a `$derived` after
  the component unmounts. Reads after unmount now return the values from when the component unmounted.

- Fix the `portal` action blurring a focused element inside the portalled node whenever its options update.

- Fix events sent before the machine starts being dropped. They now run once it starts, so an input focused by an action
  or attachment enters its focused state and handles typing.
- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.
