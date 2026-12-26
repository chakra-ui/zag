---
"@zag-js/combobox": minor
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

- Add `highlightOnHover`, on by default. Set it to `false` so `data-highlighted` follows only the keyboard, and style
  the pointer with `:hover`.

- Export the `InitialHighlight` type.

- Fix opening the list highlighting a selected item that is disabled.

- Fix Enter choosing or removing a highlighted item that is disabled.

- Fix the arrow keys jumping to the first or last item when the highlighted item becomes disabled.
