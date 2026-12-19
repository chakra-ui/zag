---
"@zag-js/autocomplete": patch
---

- Close the list on Android's Back, with reason `close-watcher`. Pass `dismissable: false` to let Back navigate instead.
- Fix a late focus frame taking focus back from the field the user moved to.
