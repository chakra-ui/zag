---
"@zag-js/dom-query": patch
---

- Change `getScrollParent` to return the nearest ancestor the user can scroll right now: overflow `auto`, `scroll` or
  `overlay` with content that overflows it. Add `axis` and `stop` options.
- Remove `getNearestScrollableAncestor`; use `getScrollParent`.
