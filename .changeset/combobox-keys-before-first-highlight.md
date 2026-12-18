---
"@zag-js/combobox": patch
---

- Fix keys pressed right after opening the combobox being lost or overwritten. The first highlight is now set as soon as
  the combobox opens, so arrow keys move from it, Home and End stick, and Enter selects it.
- Fix an item highlighted with the pointer right after opening being replaced by the first highlight.
