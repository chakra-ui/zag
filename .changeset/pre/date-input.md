---
"@zag-js/date-input": major
---

- **Breaking:** Replace `isDateUnavailable` with `unavailable`, which takes a date, a `{ start, end }` span,
  `{ weekday: [0, 6] }`, a function, or a list of these. The codemod renames it.

- **Breaking:** Default `timeZone` to the browser's instead of `"UTC"`. Pass `timeZone: "UTC"` for the old behavior.

- **Breaking:** Submit a range's dates under `name`, instead of `name[0]` and `name[1]`.

- Add `segment` and `index` options to `api.focus()`, like `api.focus({ segment: "year" })`.

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Make the hidden inputs visually hidden text inputs that the browser validates and that fire `input` on change.

- Disable the input inside a disabled `fieldset`.

- Fix segment labels and announcements always being in English. They follow `locale`, and `segmentLabel` customizes
  them.

- Fix the value not resetting to `defaultValue` with its form.

- Fix `ZonedDateTime` values being shown in the `timeZone` prop's zone instead of their own.
