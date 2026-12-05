---
"@zag-js/pin-input": minor
---

- Add `reason` to `onValueChange` details: `input-change`, `paste`, `backspace-key`, `delete-key` or `script`.

- Reset the value with the form, and follow a disabled fieldset.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(pinInput.machine, { id, field: fieldApi })
  ```
