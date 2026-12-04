---
"@zag-js/date-input": minor
---

- Fix segment labels and their announcements always being in English. They now follow `locale`, and the `segmentLabel`
  translation customizes them.

- Fix the value not resetting with its form. It now goes back to `defaultValue`.

- Disable the input inside a disabled `fieldset`.

- Add `segment` and `index` options to `api.focus()` to focus a specific segment, like `api.focus({ segment: "year" })`.
