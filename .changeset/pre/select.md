---
"@zag-js/select": minor
---

- Keep the highlight on the selected item when the value or items change after opening, such as after a fetch.

- Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item. A filter input keeps
  focus.

- Add `modal` to block outside clicks and lock page scroll while the list is open.

- Close the list on Android's Back. Set `dismissable: false` to let Back navigate.

- Fix focus falling to the page when the focused item is removed, hidden or made inert.

- Fix the clear trigger erasing the value when `readOnly` is set.

- Fix a late focus frame stealing focus from the field the user moved to.

- Add `highlightOnHover`, on by default. Set it to `false` so `data-highlighted` follows only the keyboard, and style
  the pointer with `:hover`.

- Export the `InitialHighlight` type.

- Fix opening the list highlighting a selected item that is disabled.

- Fix Enter choosing or removing a highlighted item that is disabled.

- Fix the arrow keys jumping to the first or last item when the highlighted item becomes disabled.
