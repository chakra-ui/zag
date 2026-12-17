---
"@zag-js/listbox": patch
---

- Fix ArrowUp, ArrowDown, `highlightNext` and `highlightPrevious` ignoring `loopFocus` in a grid listbox. They now move
  from the last row to the first row and back, in the same column.
