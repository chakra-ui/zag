---
"@zag-js/angle-slider": patch
---

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix missing `aria-disabled`, `aria-readonly` and `aria-invalid` on the thumb.

- Fix missing `data-invalid` on the value text and markers.

- Fix a click or drag landing between steps when `step` doesn't divide 360 evenly.
