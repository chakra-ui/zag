---
"@zag-js/select": patch
---

- Fix keys pressed right after opening the select from the keyboard being dropped. Arrow keys, Home, End, typeahead and
  Enter now act on the list even before it takes focus (fixes #3783).
