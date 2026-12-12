---
"@zag-js/select": patch
---

- Fix keys pressed on the trigger while the select is open being dropped. Arrow keys, Home, End, typeahead and Enter now
  act on the list before the content takes focus.
- Fix the content taking focus after the select closes or unmounts before its initial focus frame runs.
