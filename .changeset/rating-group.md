---
"@zag-js/rating-group": major
---

- **Breaking:** Replace `allowHalf` with `step`. Use `step: 0.5` for half stars.

  ```diff
  - useMachine(ratingGroup.machine, { allowHalf: true })
  + useMachine(ratingGroup.machine, { step: 0.5 })
  ```

- **Breaking:** Replace the item state's `half` and `data-half` with `fill`, how much of the item is highlighted from 0
  to 1. Items also set `--rating-group-item-fill`, so CSS can clip a star at any step.

- Add `api.focus()` to focus the checked star, or the first star when nothing is rated.

- Add `reason` to `onValueChange` details: `item-click`, `keyboard`, `form-reset` or `script`.

- **Breaking:** Submit an empty value while unrated, instead of `-1`, so `required` catches it.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(ratingGroup.machine, { id, field: fieldApi })
  ```

- Fix arrow keys, Home, End and Space doing nothing while the pointer is over the stars.

- Fix the focus ring showing after clicking a star or the label.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
