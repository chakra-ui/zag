---
"@zag-js/combobox": patch
---

- Fix unmatched text staying in the input when the trigger, `Alt+ArrowUp` or `setOpen(false)` closes the list.
- Keep the typed text and the value when a controlled `open` refuses to close.
- Fix `Escape` replacing an item chosen after emptying the input with the earlier one.
- Fix the selected label not coming back when the results don't include it.
- Fix `Escape` and clicks outside being mistaken for other closes when results arrive before a controlled `open`
  changes.
- Fix the text being typed getting cleared when a chip is removed or a selected item loads.
- Fix keys pressed right after removing a chip with the keyboard getting lost.
- Fix the create option not being highlighted when the typed text stops matching, so `Enter` discarded the text.
- Add `escape-key`, `trigger-click` and `arrow-key` to the `onInputValueChange` reasons.
