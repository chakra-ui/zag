---
"@zag-js/date-picker": patch
---

- Add `modal`, off by default, to block outside clicks and lock page scroll while the calendar is open. The inputs and
  triggers stay usable.
- Close the calendar on Android's Back, with reason `close-watcher`.
- Fix a late focus frame taking focus back from the field the user moved to.
