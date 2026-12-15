---
"@zag-js/query-input": patch
"@zag-js/combobox": patch
---

- Fix React `onChange` not firing when the first edit after a value set from code matched the earlier text, like typing
  the same text again after resetting a controlled query input.
