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

- Add `reason` to `onVisibilityChange` details: `trigger-click`, `form-submit`, `form-reset`, `page-hide` or `script`.
- Hide the password when the page is hidden, so the back-forward cache doesn't keep it in plain text.
- Fix form reset always hiding the password instead of restoring `defaultVisible`.
- Fix the input still being `type="text"` when the form submits, which kept password managers from saving it.
