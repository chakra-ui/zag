---
"@zag-js/cascade-select": minor
---

- Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item.

- Add `modal` to block outside clicks and lock page scroll while the list is open.

- Close the list on Android's Back. Set `dismissable: false` to let Back navigate.

- Keep the highlight on the selected path when the value changes after opening.

- Fix focus falling to the page when the focused item is removed, hidden or made inert.

- Fix the clear trigger erasing the value when `readOnly` is set.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix opening highlighting a selected item that is disabled. The nearest enabled parent is highlighted instead.

- Fix Enter choosing or removing a highlighted item that is disabled.

- Fix Space not choosing the highlighted item.

- Fix missing `aria-invalid` on the trigger.
