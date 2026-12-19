---
"@zag-js/dom-query": patch
"@zag-js/drawer": patch
---

- Let Drawer wait for nested content to finish scrolling before taking over a swipe in RTL, reversed rows and reversed
  columns.
- Let Drawer take over a swipe at the far edge of content that ends on a fractional pixel, such as at 125% zoom.
