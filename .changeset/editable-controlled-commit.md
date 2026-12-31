---
"@zag-js/editable": patch
---

- Fix a controlled commit being reported as a cancel, losing the edit, when the user types before `editingValue`
  changes.
