---
"@zag-js/utils": patch
---

Fix `isEqual` treating any two dates, maps, sets, regular expressions or files as equal. This affects
`collection.isEqual` when items hold such values.
