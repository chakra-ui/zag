---
"@zag-js/select": minor
---

- Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item. A select with a
  filter input keeps focus in the input.
- Fix focus falling to the page when the focused item is removed, hidden or made inert while the select is open.
