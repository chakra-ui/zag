---
"@zag-js/gridlist": minor
---

- Add `reason` to `onValueChange` (`item-select`, `select-all`, `keyboard`, `escape-key`, `script`) and `onFocusChange`
  (`pointer`, `keyboard`, `typeahead`, `focus`, `script`) details.

- Speed up rendering with many selected items.

- **Breaking:** Replace `selectionBehavior` with `selectionMode: "extended"`. `multiple` shows checkboxes, and
  `extended` replaces the selection on click, extends it with Ctrl/Shift and moves it with the arrow keys.

- **Breaking:** Remove `disallowEmptySelection`, `escapeKeyBehavior`, `keyboardNavigationBehavior`, `disabledBehavior`
  and `autoFocus`. Set `deselectable: false` to keep one item selected, and call `api.focus()` to move focus into the
  list.

- **Breaking:** Default `selectionMode` to `single`.

- **Breaking:** Rename the `stack` layout to `list`.

- Add `disallowSelectAll` to turn off Ctrl+A.

- Add `api.focus()` to move focus into the list.

- Fix Shift+click to extend the range from the last clicked item.

- Fix select all to skip disabled items.

- Fix arrow keys inside a text or number field in a row moving between rows.

- Fix Enter to call `onAction` when one is passed, and select otherwise.
