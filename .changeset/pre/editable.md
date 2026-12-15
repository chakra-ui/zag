---
"@zag-js/editable": patch
---

- Fix clearing the whole input in React not updating the draft, so committing kept the old text and reopening after a
  cancel showed an empty input.
