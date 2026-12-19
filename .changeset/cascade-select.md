---
"@zag-js/cascade-select": patch
---

- Add `modal`, off by default, to block outside clicks and lock page scroll while the list is open.
- Fix the clear trigger erasing the value when `readOnly` is set.
- Close the list on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate instead.
- Keep the highlight on the selected path when the value changes after the list opens, until the user moves it.
- Fix a late focus frame taking focus back from the field the user moved to.
