---
"@zag-js/dialog": patch
---

- Close the dialog on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate
  instead.
