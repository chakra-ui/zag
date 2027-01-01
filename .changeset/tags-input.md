---
"@zag-js/tags-input": patch
---

- Run `validate` on edited tags, and call `onValueInvalid` when an edit is rejected.

- Fix editing a tag saving the raw text instead of running it through `normalizeValue`, which let in duplicates with
  extra spaces.

- Fix the input text and caret changing when a controlled `inputValue` refuses an edit.

- Fix the tags input still looking focused after it's disabled while focused.
