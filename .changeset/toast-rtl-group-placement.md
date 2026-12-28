---
"@zag-js/toast": patch
---

- Fix toast group placement double-flipping in RTL (`dir="rtl"`) by using logical placement checks for `alignItems` and `insetInlineStart`/`insetInlineEnd` while mapping physical `offsets` and safe-area insets to the active edge.
