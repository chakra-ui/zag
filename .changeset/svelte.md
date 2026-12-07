---
"@zag-js/svelte": patch
---

- Fix a stale value and a `derived_inert` warning when a machine reads a prop or `id` computed from a `$derived` after
  the component unmounts. Reads after unmount now return the values from when the component unmounted.

- Fix the `portal` action blurring a focused element inside the portalled node whenever its options update.
