---
"@zag-js/dom-query": patch
---

- Fix focus not returning to the element focused before a modal popup without a trigger opened, such as a dialog opened
  with `api.setOpen(true)`.
