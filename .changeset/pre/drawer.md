---
"@zag-js/drawer": patch
---

- Close the drawer on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate
  instead.
