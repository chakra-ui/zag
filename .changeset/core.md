---
"@zag-js/core": patch
---

- Fix `memo` in a machine's `computed` sharing one cache across all instances of the machine. Each instance now keeps
  its own, so several components on a page no longer recompute each other's values on every render.
- Return `and`, `or` and `not` from `setup` directly, and remove `guards`.

  ```ts
  // before
  const { createMachine, guards } = setup<Schema>()
  const { and, not } = guards

  // after
  const { createMachine, and, not } = setup<Schema>()
  ```
