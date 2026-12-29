---
"@zag-js/testing": patch
---

- **Breaking:** Change `seeInputSelection(2, 6)` to `seeInputSelection({ start: 2, end: 6 })` in `AutocompleteModel` and
  `PasswordInputModel`.
- **Breaking:** Add `resetForm()` to `Driver`. Custom drivers need to implement it.
- Add `resetForm()` to every model. It resets the form around the component.
- Add `seeItemIsInView()` to `AutocompleteModel`.
