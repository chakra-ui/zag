---
"@zag-js/combobox": patch
---

- Add `modal` to block outside clicks and lock page scroll while the list is open.

- Close the list on Android's Back. Set `dismissable: false` to let Back navigate.

- Keep the highlight on the selected item when the value changes after opening.

- Fix tapping the trigger, an item or the clear trigger opening the on-screen keyboard. Touch now leaves focus where it
  is.

- Fix keys pressed right after opening being lost to the first highlight.

- Fix a pointer highlight right after opening being replaced by the first highlight.

- Fix the highlight staying on the selected item after typing; new results highlight the first match.

- Fix a late focus frame stealing focus from the field the user moved to.
