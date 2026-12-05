---
"@zag-js/date-input": major
---

- Fix segment labels and their announcements always being in English. They now follow `locale`, and the `segmentLabel`
  translation customizes them.

- Fix the value not resetting with its form. It now goes back to `defaultValue`.

- Disable the input inside a disabled `fieldset`.

- Add `segment` and `index` options to `api.focus()` to focus a specific segment, like `api.focus({ segment: "year" })`.

- **Breaking:** Replace `isDateUnavailable` with `unavailable`, which takes a date, a `{ start, end }` span,
  `{ weekday: [0, 6] }`, a function, or a list of these. The codemod renames it.

- **Breaking:** Default `timeZone` to the browser's instead of `"UTC"`, so `valueAsDate` and the placeholder date match
  the reader's day. Pass `timeZone: "UTC"` for the old behavior.

- **Breaking:** Submit a range's dates under `name`, instead of `name[0]` and `name[1]`.

- Make the hidden inputs visually hidden text inputs that the browser validates. They fire `input` when the value
  changes and move focus to the segments when focused.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(dateInput.machine, { id, field: fieldApi })
  ```
