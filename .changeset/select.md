---
"@zag-js/select": patch
---

- Fix Enter and the arrow keys acting on the list while composing text in the filter input, such as Japanese or Chinese.

- Fix the scrollbar and the selected item's position with `alignItemWithTrigger` when the content has a border, padding,
  margin or header, animates in, or nearly fills the viewport.

- Fix the keyboard still changing an open select after its fieldset is disabled.

- Fix the native select keeping an autofill that a controlled `value` refuses.

- Fix a refused pick clearing the label of a selected item that isn't in the collection.

- Fix focus moving to the wrong place after a click outside when something else happens before a controlled `open`
  changes.
