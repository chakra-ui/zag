---
"@zag-js/popover": patch
---

- Close the popover on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate
  instead.
