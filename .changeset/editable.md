---
"@zag-js/editable": major
---

- **Breaking:** Read the text with `getValueText` instead of holding it. `value`, `defaultValue` and `onValueChange` are
  removed; keep the text in your state and update it in `onCommit`.

  ```diff
  + const [title, setTitle] = useState("Quarterly report")
    editable.machine({
  -   defaultValue: "Quarterly report",
  -   onValueCommit: (details) => save(details.value),
  +   getValueText: () => title,
  +   onCommit: (details) => setTitle(details.text),
    })
  ```

- **Breaking:** Rename `onValueCommit` to `onCommit` and `onValueRevert` to `onCancel`. `onCommit` is no longer called
  when the text didn't change.

- **Breaking:** Replace `edit`, `defaultEdit` and `onEditChange` with `editingValue`, `defaultEditingValue` and
  `onEditingValueChange`. A single field uses `""` while editing and `null` otherwise.

- **Breaking:** Remove `submitMode`. `Enter` and leaving the input always commit; to discard on click outside, skip
  saving in `onCommit` when `reason` is `"interact-outside"`.

- **Breaking:** Remove the edit, submit and cancel trigger parts, with `translations.edit`, `submit` and `cancel`.
  Render your own buttons calling `api.edit()`, `api.commit()` (was `api.submit()`) and `api.cancel()`, and call
  `preventDefault()` in `onInteractOutside` when the target is one of them so the edit stays open.

- **Breaking:** Remove `autoResize`. Add `field-sizing: content` to the input, or call `autoResizeInput` from
  `@zag-js/dom-query/auto-resize` where it isn't supported.

- **Breaking:** Remove `selectOnFocus` and `activationMode: "focus"`. Starting an edit always selects the text, and
  `activationMode` defaults to `"click"`.

- **Breaking:** Rename `activationMode: "none"` to `"manual"`.

- **Breaking:** Remove the root, label, area and control parts, with `getRootState`. Editable is now the preview and the
  input; set `aria-label` on the input, and render your own wrapper and buttons.

- **Breaking:** Remove `placeholder`, `api.valueText` and `data-placeholder-shown`, and stop rendering the text in the
  preview. Render the text yourself, with your own fallback when it's empty, and set `placeholder` on the input.

- **Breaking:** Remove `readOnly`, `required`, `invalid`, `name` and `form`. Use `canEdit` for read-only items, set
  `aria-required` and `aria-invalid` on your input, and render your own hidden input with the text for forms.

- **Breaking:** Remove `maxLength`. Set `maxLength` on your input instead.

- **Breaking:** Remove `translations`. The input no longer gets a default `aria-label`; set your own.

- **Breaking:** Rename `api.value` to `api.inputValue` and `api.setValue` to `api.setInputValue`.

- **Breaking:** Remove `onPointerDownOutside` and `onFocusOutside`. `onInteractOutside` covers both, and its details
  hold `type`, `target` and `focusable` directly instead of under `event.detail`.

- Add list editing: one editable can serve many items. Pass `value` to `getPreviewProps`, check items with
  `api.isEditing(value)` and `api.isEditable(value)`, and use `canEdit` to lock items.

- Add `validate` to keep the input open when the text is rejected.

- Add `api.edit({ value, text })` to start editing an item, optionally with other text.

- Add `F2` to start editing from the focused preview.

- Return focus to the element that started an edit, such as a Rename button, when it ends.

- Return whether editing started from `api.edit()`.

- Add `reason` to `onCommit`, `onCancel`, `validate` and `onEditingValueChange` details.

- Fix `Escape` in the input also closing a surrounding dialog.

- Fix IME composition committing the text before it is confirmed.
