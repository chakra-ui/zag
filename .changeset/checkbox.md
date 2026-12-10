---
"@zag-js/checkbox": minor
---

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add a `hiddenInput` part to the hidden input.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Fix the hidden input staying toggled when a controlled checkbox keeps its value.

- Fix `setChecked` and `toggleChecked` on a controlled checkbox reporting a second change that undid the first.
