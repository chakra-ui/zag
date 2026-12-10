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

- Add `reason` to `onValueComplete` and `onValueInvalid` details.
- Add the `inputMode` prop to choose the touch keyboard.
- Add `data-filled` and `data-focus` to the root, and `filled` and `focused` to its state.
- Fire `onValueComplete` whenever a user change leaves the code full, not only the first time, and not when the `value`
  prop fills it.
- Rename `type` to `validationType`, so it isn't mistaken for the input's `type` attribute.
- Remove the `placeholder` prop. Inputs no longer show `○` by default; set the `placeholder` attribute on each input.
- Remove `api.setValueAtIndex`. Pass the full value to `api.setValue`.
- Fix a form reset reporting the previous change's reason; it now reports `form-reset`.
- Fix an autofilled code reporting `paste`; it now reports `input-change`.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
