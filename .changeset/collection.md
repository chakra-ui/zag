---
"@zag-js/collection": minor
---

- Add `getFirstEnabledValue` to `ListCollection`. It returns the first of the given values that isn't disabled.

- Fix `createListNavigation` losing its place when the current item is disabled, and make it faster on large lists.
