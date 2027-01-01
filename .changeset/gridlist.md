---
"@zag-js/gridlist": patch
---

- Fix focus being lost when the focused row is removed. It now moves to the next row, else the previous one.

- Fix a `flushSync` warning in React when the focused item is removed.

- Fix typeahead ignoring the letter `a`, and highlighting the matching row without moving focus to it.

- Fix the select all shortcut not working with Caps Lock on.

- Fix a row being focused or selected when a button inside it is clicked and removes itself or the row.
