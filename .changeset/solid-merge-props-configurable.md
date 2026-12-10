---
"@zag-js/solid": patch
---

- Fix `mergeProps` defining non-configurable getters, which crashed Solid DevTools with "Cannot redefine property".
