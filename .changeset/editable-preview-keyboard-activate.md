---
"@zag-js/editable": patch
---

- Fix Enter and Space on the focused preview not starting edit mode when `activationMode` is `"click"` or `"dblclick"`.
  In those modes the preview now has `role="button"` and takes its name from the value.
