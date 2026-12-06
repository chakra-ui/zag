---
"@zag-js/listbox": major
---

- **Breaking:** Remove `focused` from `getItemState()`. Use `highlighted`, which is set while the list has focus, or
  `focusVisible` for keyboard focus. `highlighted` is no longer deprecated.

- Add a select-all option for `multiple` with `getSelectAllProps` and `getSelectAllState`.

- Add Page Up and Page Down to move the highlight by `pageSize` items (default `10`).

- Fix `selectAll()` and `Ctrl/Cmd+A` selecting disabled items.

- Speed up rendering with many selected items.

- Add `reason` to `onValueChange` (`item-select`, `select-all`, `keyboard`, `escape-key`, `script`) and
  `onHighlightChange` (`pointer`, `keyboard`, `typeahead`, `script`) details.
- Add `data-focus-visible` to the highlighted item while the list has keyboard focus, for a keyboard-only focus ring.
- Add `api.focus()` to focus the list, or its filter input when it has one.
- Show `data-highlighted` while the list has any focus, including after a click. Use `data-focus-visible` for a
  keyboard-only ring.
- Fix a disabled listbox staying in the tab order and showing a highlight when clicked. The list and content get
  `data-disabled`, and the list gets `aria-disabled`.
