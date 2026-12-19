---
"@zag-js/menu": patch
---

- Fix the arrow keys, Home, End and typeahead landing on items the page hides with `hidden`, `display: none` or `inert`.
- Close the menu on Android's Back, one submenu at a time, with reason `close-watcher`. Pass `dismissable: false` to let
  Back navigate instead.
- Fix a late focus frame taking focus back from the field the user moved to.
