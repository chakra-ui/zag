---
"@zag-js/listbox": minor
---

- Add a select-all option for `multiple` with `getSelectAllProps` and `getSelectAllState`.

- Add Page Up and Page Down to move the highlight by `pageSize` items (default `10`).

- Fix `selectAll()` and `Ctrl/Cmd+A` selecting disabled items.

- Speed up rendering with many selected items.

- Add `reason` to `onValueChange` (`item-select`, `select-all`, `keyboard`, `escape-key`, `script`) and
  `onHighlightChange` (`pointer`, `keyboard`, `typeahead`, `script`) details.
