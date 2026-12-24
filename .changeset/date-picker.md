---
"@zag-js/date-picker": patch
---

- Add `modal` to block outside clicks and lock page scroll while the calendar is open.

- Close the calendar on Android's Back.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.

- Fix the trigger missing `data-invalid` when the date picker is invalid.
