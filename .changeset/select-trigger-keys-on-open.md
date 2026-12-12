---
"@zag-js/select": patch
---

- Fix keys pressed on the trigger while the select is open being dropped. Arrow keys, Home, End, typeahead and Enter now
  act on the list before it takes focus, and Enter reports the `item-select` reason.
