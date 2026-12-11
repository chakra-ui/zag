---
"@zag-js/combobox": major
---

- **Breaking:** Replace `inputBehavior` with `autoHighlight`. Inline completion and search fields that submit on Enter
  (`alwaysSubmitOnEnter`) move to `@zag-js/autocomplete`.

  ```diff
  - inputBehavior: "autohighlight",
  + autoHighlight: true,
  ```

- **Breaking:** Submit the selected value with `getHiddenInputProps`. The form gets the item's value instead of its
  label, and `name`, `form` and `required` move to the hidden input (the input gets `aria-required`). With `multiple`,
  render one per item in `value`.

  ```diff
    <input {...api.getInputProps()} />
  + <input {...api.getHiddenInputProps()} />
  ```

- **Breaking:** Clear a single selection when its text is emptied. `Escape` brings it back while the list is open, and
  `onValueChange` reports `"input-clear"` and `"escape-key"`.

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Add chips for `multiple` with `getChipGroupProps`, `getChipProps` and `getChipRemoveTriggerProps`.

- Add a create option with `onCreate` and `getCreateItemProps`. It shows when the text matches no item and selects the
  value `onCreate` returns; return a Promise to create on a server (`signal` aborts when the list closes or text
  changes).

- Add a select-all option for `multiple` with `getSelectAllProps`, `getSelectAllState` and `selectAll()`.

- Add `maxSelected` to cap how many items `multiple` can select, and `api.isMaxSelected`. Once reached, other items,
  select-all and the create option are disabled.

- Add `getSeparatorProps`, Page Up and Page Down (`pageSize`, default `10`), and a `highlightedItem` translation.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `reason` to `onHighlightChange` details (`pointer`, `keyboard` or `script`), and `select-all` and `form-reset`
  value change reasons.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Add `data-align` and `align` to the content and its state, and `data-disabled` and `data-readonly` to the input.

- Add a `hiddenInput` part to the hidden input. It's validated by the browser, fires `input` on change, and passes focus
  to the input.

- Warn in development when `name` is set but the hidden input (or, with `multiple`, the per-value inputs) isn't
  rendered.

- Center the highlighted item when the list opens.

- Restore the initial value on form reset, and disable the combobox inside a disabled fieldset.

- Fix a controlled `inputValue` that rejects or transforms an edit, and IME composition committing text early.

- Fix a value selected before its item exists never resolving its label.

- Fix `Escape` needing a second press, Tab stopping on a scrolling list, and `Enter` submitting in Vue when the text
  would be rejected.

- Fix mounting open (`defaultOpen`, controlled `open` or `inline`) moving focus into the input. Use `autoFocus` for
  that.

- Fix an inline list without a content part: the highlighted option scrolls into view, `scrollToIndexFn` finds it with
  `getElement()`, and Enter right after typing selects the first match.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Fix the list jumping to the top while its exit animation plays.

- Speed up rendering with many selected items: 10k selected items render in ~3ms instead of ~465ms.
