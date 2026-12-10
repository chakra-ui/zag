---
"@zag-js/pin-input": minor
---

- **Breaking:** Rename `type` to `validationType`.

- **Breaking:** Remove the `placeholder` prop. Inputs no longer show `○` by default; set `placeholder` on each input.

- **Breaking:** Remove `api.setValueAtIndex`. Pass the full value to `api.setValue`.

- Add `reason` to `onValueChange` details (`input-change`, `paste`, `backspace-key`, `delete-key` or `script`), and to
  `onValueComplete` and `onValueInvalid` details.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `inputMode` to choose the touch keyboard.

- Add `data-filled` and `data-focus` to the root, and `filled` and `focused` to its state.

- Add a `hiddenInput` part to the hidden input.

- Fire `onValueComplete` whenever a user change leaves the code full, not only the first time, and not when the `value`
  prop fills it.

- Reset the value with the form, reporting `form-reset`, and follow a disabled fieldset.

- Fix an autofilled code reporting `paste`; it now reports `input-change`.
