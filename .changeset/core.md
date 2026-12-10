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

- Add `subscribeMachines`, which hears every machine on the page: those already running, then each one that starts or
  stops. Tools like an agent bridge or devtools can read a machine's state and send it events through it, and call its
  `subscribe` to hear each change once the page has updated.
