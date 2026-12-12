---
"@zag-js/dom-query": patch
---

Fix the missing `@zag-js/dom-query/tabbable` export. It was nested under `./swipe` in the published `exports` map, so
imports of `@zag-js/dom-query/tabbable` failed to resolve.
