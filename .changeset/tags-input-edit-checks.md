---
"@zag-js/tags-input": patch
---

- Fix editing a tag saving the raw text instead of running it through `normalizeValue`, which let in duplicates with
  extra spaces.
- Run `validate` on edited tags, and call `onValueInvalid` when an edit is rejected.
