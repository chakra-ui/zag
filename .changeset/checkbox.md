---
"@zag-js/checkbox": minor
---

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(checkbox.machine, { id, field: fieldApi })
  ```

- Fix the hidden input staying toggled when a controlled checkbox keeps its value. Form data and screen readers now
  match the controlled state.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
