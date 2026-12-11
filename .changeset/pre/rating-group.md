---
"@zag-js/rating-group": major
---

- **Breaking:** Replace `allowHalf` with `step`. Use `step: 0.5` for half stars.

- **Breaking:** Replace the item state's `half` and `data-half` with `fill`, how much of the item is highlighted from 0
  to 1. Items also set `--rating-group-item-fill`, so CSS can clip a star at any step.

- **Breaking:** Submit an empty value while unrated, instead of `-1`, so `required` catches it.

- Add `invalid`, which sets `data-invalid` on the parts and `aria-invalid` on the control.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `api.focus()` to focus the checked star, or the first star when nothing is rated.

- Add `reason` to `onValueChange` details: `item-click`, `keyboard`, `form-reset` or `script`.

- Add a `hiddenInput` part to the hidden input.

- Fix arrow keys, Home, End and Space doing nothing while the pointer is over the stars.

- Fix the focus ring showing after clicking a star or the label.
