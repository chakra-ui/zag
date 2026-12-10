---
"@zag-js/combobox": major
---

- **Breaking:** Replace `inputBehavior` with `autoHighlight`. Inline completion moves to `@zag-js/autocomplete`, and so
  do search fields that submit on Enter (`alwaysSubmitOnEnter` is removed).

  ```diff
  - inputBehavior: "autohighlight",
  + autoHighlight: true,
  ```

- **Breaking:** Submit the selected value with `getHiddenInputProps`. The form now gets the item's value instead of its
  label, and `name` and `form` move to the hidden input. With `multiple`, render one per item in `value`.

  ```diff
    <input {...api.getInputProps()} />
  + <input {...api.getHiddenInputProps()} />
  ```

- **Breaking:** Clear a single selection when its text is emptied. `Escape` brings it back while the list is open, and
  `onValueChange` reports `"input-clear"` and `"escape-key"`.

- Add chips for `multiple` with `getChipGroupProps`, `getChipProps` and `getChipRemoveTriggerProps`.

- Add a create option with `onCreate` and `getCreateItemProps`. It shows when the text matches no item, and selects the
  value `onCreate` returns. Return a Promise to create on a server; `signal` aborts when the list closes or the text
  changes.

  ```ts
  async onCreate({ inputValue, signal }) {
    const tag = await createTag(inputValue, { signal })
    return tag.id
  }
  ```

- Add a select-all option for `multiple` with `getSelectAllProps`, `getSelectAllState` and `selectAll()`.

- Add `getSeparatorProps`, Page Up and Page Down (`pageSize`, default `10`), and a `highlightedItem` translation.

- Center the highlighted item when the list opens, like select.

- Fix a controlled `inputValue` that rejects or transforms an edit, and IME composition committing text early.

- Fix a value selected before its item exists never resolving its label.

- Fix `Escape` needing a second press, Tab stopping on a scrolling list, and `Enter` submitting in Vue when the text
  would be rejected.

- Speed up rendering with many selected items: 10k selected items render in ~3ms instead of ~465ms.

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Fix mounting open, with `defaultOpen`, a controlled `open` or `inline`, moving focus into the input. Focus only moves
  on mount with `autoFocus`; opening from the trigger, the API or a controlled `open` still focuses the input.

- Fix an inline list rendered without a content part: the highlighted option now scrolls into view, `scrollToIndexFn`
  finds it with `getElement()`, and Enter right after typing selects the first match.

- Add `maxSelected` to cap how many items `multiple` can select. Once reached, the other items, select-all and the
  create option are disabled, and a blocked selection is announced. Read it with `api.isMaxSelected`.

- Restore the initial value when the parent form is reset, and disable the combobox inside a disabled fieldset.

- Add a `reason` to `onHighlightChange` details: `pointer`, `keyboard` or `script`.

- Add `select-all` and `form-reset` value change reasons.

- Add `data-align` to the content, and `align` to the content state.

- Add `data-disabled` and `data-readonly` to the input.

- **Breaking:** Move `required` from the input to the hidden input, so the browser checks the selected value rather than
  the typed text. The input gets `aria-required`. Render `getHiddenInputProps()` to keep native validation.

- Make the hidden input a visually hidden text input that the browser validates. It fires `input` when the value changes
  and moves focus to the input when focused.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(combobox.machine, { id, field: fieldApi })
  ```

- Warn in development when `name` is set but the hidden input isn't rendered, or, with `multiple`, the per-value inputs
  aren't.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Fix the list jumping to the top while its exit animation plays. It now resets when the list opens again.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
