---
"@zag-js/combobox": patch
---

- Fix keys pressed right after opening the combobox from the keyboard being overwritten by the first highlight, which
  waits a frame. Arrow keys now move from the item it highlights, Home and End stick, and Enter selects it.
- Fix an item highlighted with the pointer right after opening being replaced by the first highlight.
