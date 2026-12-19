---
"@zag-js/combobox": patch
"@zag-js/autocomplete": patch
---

- Fix tapping the trigger, an item or the clear trigger opening the on-screen keyboard when the input wasn't focused. A
  touch press now leaves focus where it is; a mouse press or a press while typing still focuses the input.
