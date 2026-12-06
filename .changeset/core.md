---
"@zag-js/core": patch
---

- Fix `memo` in a machine's `computed` sharing one cache across all instances of the machine. Each instance now keeps
  its own, so several components on a page no longer recompute each other's values on every render.
