---
"@zag-js/password-input": minor
---

- Add `capsLock` to the api and root state, and `data-capslock` to every part while Caps Lock is on and the input has
  focus.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(passwordInput.machine, { id, field: fieldApi })
  ```
