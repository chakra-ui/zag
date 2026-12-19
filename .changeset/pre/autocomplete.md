---
"@zag-js/autocomplete": patch
---

- Close the list on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate instead.
