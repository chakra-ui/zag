---
"@zag-js/color-picker": patch
---

- Add `modal`, off by default, to block outside clicks and lock page scroll while the picker is open.
- Close the picker on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate
  instead.
- Fix a late focus frame taking focus back from the field the user moved to.
