---
"@zag-js/combobox": patch
---

- Add `modal`, off by default, to block outside clicks and lock page scroll while the list is open. The input, triggers
  and chips stay usable.
- Fix keys pressed right after opening the combobox being lost or overwritten by the first highlight.
- Fix an item highlighted with the pointer right after opening being replaced by the first highlight.
- Close the list on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate instead.
- Keep the highlight on the selected item when the value changes after the list opens, until the user moves it.
- Fix the highlight staying on the selected item after typing, so new results now highlight the first match.
- Fix a late focus frame taking focus back from the field the user moved to.
