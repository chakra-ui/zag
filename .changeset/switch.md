---
"@zag-js/switch": minor
---

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Add a `hiddenInput` part to the hidden input.

- Add `role="switch"` to the hidden input so screen readers announce a switch, not a checkbox.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Fix the hidden input staying toggled when a controlled switch keeps its value.

- Fix `setChecked` and `toggleChecked` on a controlled switch reporting a second change that undid the first.
