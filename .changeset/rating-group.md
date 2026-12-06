---
"@zag-js/rating-group": major
---

- Add `reason` to `onValueChange` details: `item-click`, `keyboard`, `form-reset` or `script`.

- **Breaking:** Submit an empty value while unrated, instead of `-1`, so `required` catches it.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(ratingGroup.machine, { id, field: fieldApi })
  ```

- Fix arrow keys, Home, End and Space doing nothing while the pointer is over the stars.
