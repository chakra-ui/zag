---
"@zag-js/tags-input": patch
---

- Fix editing a tag saving the raw text instead of running it through `sanitizeValue`, which let in duplicates with
  extra spaces.
