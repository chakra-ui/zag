---
"@zag-js/angle-slider": patch
---

- Add `aria-valuetext` to the thumb, so screen readers read the angle in degrees. Change the text with
  `getAriaValueText`, like `45°, North-east`.

- Make `value`, `defaultValue` and `api.setValue()` snap to the `step`. `api.setValue()` also wraps around a full turn
  instead of stopping at `0` and `359`.

- Make the arrow and page keys wrap around the top, like dragging does.

- Fix <kbd>End</kbd> going to `359` when it isn't on the `step`, and `aria-valuemax` not matching the highest angle.

- Fix `onValueChangeEnd` reporting the previous value when `value` is controlled.

- Fix the slider staying enabled inside a disabled `fieldset`, and a drag continuing after it's disabled.

- Fix a form reset not restoring the initial value.

- Fix the thumb drifting away from the pointer when dragged in RTL.
