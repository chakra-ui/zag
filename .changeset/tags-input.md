---
"@zag-js/tags-input": major
---

- **Breaking:** Rename the delete trigger to a remove trigger. `npx @zag-js/codemod v2` makes these changes for you.

  ```diff
  - <button {...api.getItemDeleteTriggerProps(item)}>×</button>
  + <button {...api.getItemRemoveTriggerProps(item)}>×</button>
  ```

  The part is now `data-tags-input-item-remove-trigger`, `ids.itemDeleteTrigger` is `ids.itemRemoveTrigger`,
  `data-delete-intent` is `data-remove-intent`, and the `deleteTagTriggerLabel` and `tagDeleted` translations are
  `removeTagTriggerLabel` and `tagRemoved`.

- **Breaking:** Submit each tag as its own value under `name`, instead of one comma-separated string. Render
  `getHiddenInputProps({ value })` per tag, and keep `getHiddenInputProps()` for `required` and form reset.

  ```tsx
  <>
    <input {...api.getHiddenInputProps()} />
    {api.value.map((value, index) => (
      <input key={index} {...api.getHiddenInputProps({ value })} />
    ))}
  </>
  ```

- **Breaking:** Remove a single tag with `api.removeValue(value)`. `api.clearValue()` now only removes every tag; it
  used to take an item id.

- **Breaking:** Remove `api.setValueAtIndex` and `api.clearInputValue`. Use `api.setValue(api.value.with(index, tag))`
  and `api.setInputValue("")`.

- **Breaking:** Rename `api.atMax` to `api.isAtMax`, and `sanitizeValue` to `normalizeValue`.

- **Breaking:** Write `onValueInvalid` reasons in kebab-case: `range-overflow` and `invalid-tag`.

- **Breaking:** Remove `onPointerDownOutside` and `onFocusOutside`. `onInteractOutside` covers both, and its details
  hold `type`, `target` and `focusable` directly instead of under `event.detail`.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `reason` to `onValueChange`, `onInputValueChange` and `onHighlightChange` details.

- Add a `duplicate` reason to `onValueInvalid`, for a typed or pasted tag that already exists.

- Add a `hiddenInput` part to the hidden input.

- Warn in development when `name` is set but the hidden input, or the per-tag inputs, aren't rendered.

- Keep the typed text when a tag is rejected, so it can be fixed instead of retyped.

- Fix a click outside right after an arrow key leaving the tag highlighted.
