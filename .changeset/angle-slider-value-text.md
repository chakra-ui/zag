---
"@zag-js/angle-slider": patch
---

- Add `aria-valuetext` to the thumb, so screen readers read the angle in degrees.
- Add `getAriaValueText` to change that text, like `45°, North-east`.
- Make `api.setValue()` snap to the `step` and wrap around a full turn, instead of stopping at `0` and `359`.
- Fix `value` and `defaultValue` not snapping to the `step`.
