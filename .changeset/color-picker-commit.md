---
"@zag-js/color-picker": patch
---

- Fix `onValueChangeEnd` reporting the previous color for swatch clicks and key presses when `value` is controlled.
- Fix negative channel values, like OKLab's `a` and `b`, being impossible to type.
- Fix the `css` channel input ignoring the typed alpha, and text inputs rejecting colors pasted with spaces around them.
- Fix a swatch outside `gamut` never showing as checked.
- Fix the sliders, area and format trigger still working in a disabled picker or fieldset.
- Fix a color picked with the eye dropper being applied after the picker turns disabled or read-only.
- Make a label click focus the trigger when the control has no hex input.
