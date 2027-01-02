---
"@zag-js/combobox": patch
---

- Add `escape-key`, `trigger-click` and `arrow-key` to the `onInputValueChange` reasons.

- Fix unmatched text staying in the input when the trigger, `Alt+ArrowUp` or `setOpen(false)` closes the list.

- Fix the input text when a controlled `value` refuses a pick or a clear, or a controlled `open` refuses to close.

- Fix a selected or created item's text disappearing when the collection doesn't include it.

- Fix `Escape` replacing an item chosen after emptying the input with the earlier one.

- Fix the typed text being cleared when a chip is removed or a selected item loads.

- Fix keys being lost right after a clear or a chip removal, or when a controlled `inputValue` changes or refuses the
  text.

- Fix text composed with an input method, such as Japanese or Chinese, being lost when the component re-renders.

- Fix the create option not being highlighted when the typed text stops matching, so `Enter` discarded the text.

- Fix choosing an item changing the value when the field becomes read-only while the list is open.

- Fix `Escape` and clicks outside being mistaken for other closes when results arrive before a controlled `open`
  changes.

- Fix the list staying open when Tab leaves the page.

- Fix the separator breaking the listbox's accessibility tree by giving it `role="presentation"`.
