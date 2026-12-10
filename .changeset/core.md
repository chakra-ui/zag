---
"@zag-js/core": patch
---

- **Breaking:** Return `and`, `or` and `not` from `setup` directly, and remove `guards`.

  ```diff
  - const { createMachine, guards } = setup<Schema>()
  - const { and, not } = guards
  + const { createMachine, and, not } = setup<Schema>()
  ```

- Add `subscribeMachines` to hear every machine on the page, running or starting and stopping, so tools like an agent
  bridge or devtools can read its state, send it events and `subscribe` to its changes.

- Fix `memo` in a machine's `computed` sharing one cache across all instances of the machine.
