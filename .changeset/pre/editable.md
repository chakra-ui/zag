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

- **Breaking:** Rename `onValueCommit` to `onCommit` (no longer called when the text didn't change) and `onValueRevert`
  to `onCancel`.

- **Breaking:** Replace `edit`, `defaultEdit` and `onEditChange` with `editingValue`, `defaultEditingValue` and
  `onEditingValueChange`. A single field uses `""` while editing and `null` otherwise.

- **Breaking:** Rename `api.value` to `api.inputValue`, `api.setValue` to `api.setInputValue`, `api.submit()` to
  `api.commit()`, and `activationMode: "none"` to `"manual"`.

- **Breaking:** Remove `submitMode`. `Enter` and leaving the input always commit; to discard on click outside, skip
  saving in `onCommit` when `reason` is `"interact-outside"`.

- **Breaking:** Remove the root, label, area, control, edit, submit and cancel trigger parts, with `getRootState` and
  `translations`. Editable is now the preview and the input: render your own wrapper and buttons calling `api.edit()`,
  `api.commit()` and `api.cancel()`, and set your own `aria-label` on the input.

- **Breaking:** Remove `onPointerDownOutside` and `onFocusOutside`. `onInteractOutside` covers both, and its details
  hold `type`, `target` and `focusable` directly instead of under `event.detail`. Call `preventDefault()` in it when the
  target is one of your buttons to keep the edit open.

- **Breaking:** Remove `placeholder`, `api.valueText` and `data-placeholder-shown`, and stop rendering the text in the
  preview. Render the text yourself, with your own fallback, and set `placeholder` on the input.

- **Breaking:** Remove `readOnly`, `required`, `invalid`, `name`, `form` and `maxLength`. Use `canEdit` for read-only
  items, set `aria-required`, `aria-invalid` and `maxLength` on your input, and render your own hidden input for forms.

- **Breaking:** Remove `autoResize`. Add `field-sizing: content` to the input, or call `autoResizeInput` from
  `@zag-js/dom-query/auto-resize` where it isn't supported.

- **Breaking:** Remove `selectOnFocus` and `activationMode: "focus"`. Starting an edit always selects the text, and
  `activationMode` defaults to `"click"`.

- Add list editing: pass `value` to `getPreviewProps`, check items with `api.isEditing(value)` and
  `api.isEditable(value)`, and use `canEdit` to lock items.

- Add `api.edit({ value, text })` to start editing an item, optionally with other text. It returns whether editing
  started.

- Add `validate` to keep the input open when the text is rejected.

- Add `reason` to `onCommit`, `onCancel`, `validate` and `onEditingValueChange` details.

- Add `F2` to start editing from the focused preview.

- Return focus to the element that started an edit, such as a Rename button, when it ends.

- Fix `Escape` in the input also closing a surrounding dialog.

- Fix IME composition committing the text before it is confirmed.

- Fix Enter and Space on the focused preview not starting edit mode when `activationMode` is `"click"` or `"dblclick"`.
  The preview now has `role="button"` in those modes.
