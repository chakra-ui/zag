---
"@zag-js/radio-group": minor
---

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(radioGroup.machine, { id, field: fieldApi })
  ```
