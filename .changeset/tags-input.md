---
"@zag-js/tags-input": major
---

- **Breaking:** Rename the delete trigger to a remove trigger, since a removed tag can be added again.
  `npx @zag-js/codemod v2` makes these changes for you.

  ```diff
  - <button {...api.getItemDeleteTriggerProps(item)}>×</button>
  + <button {...api.getItemRemoveTriggerProps(item)}>×</button>
  ```

  The part is now `data-tags-input-item-remove-trigger`, `ids.itemDeleteTrigger` is `ids.itemRemoveTrigger`, and the
  `deleteTagTriggerLabel` and `tagDeleted` translations are `removeTagTriggerLabel` and `tagRemoved`.

- **Breaking:** Rename `data-delete-intent`, set on a tag while its remove trigger is hovered, to `data-remove-intent`.

- **Breaking:** Remove `onPointerDownOutside` and `onFocusOutside`. `onInteractOutside` covers both, and its details
  hold `type`, `target` and `focusable` directly instead of under `event.detail`.

- Add `reason` to `onValueChange`, `onInputValueChange` and `onHighlightChange` details.

- **Breaking:** Submit each tag as its own value under `name`, instead of one comma-separated string. Render
  `getHiddenInputProps({ value })` per tag, and keep `getHiddenInputProps()` for `required` and form reset.

  ```tsx
  ;<input {...api.getHiddenInputProps()} />
  {
    api.value.map((value, index) => <input key={index} {...api.getHiddenInputProps({ value })} />)
  }
  ```

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(tagsInput.machine, { id, field: fieldApi })
  ```

- Warn in development when `name` is set but the hidden input, or the per-tag inputs, aren't rendered.

- Fix a click outside right after an arrow key leaving the tag highlighted.

- Keep the typed text when a tag is rejected, so it can be fixed instead of retyped.

- Add a `duplicate` reason to `onValueInvalid`, for a typed or pasted tag that already exists. It was dropped silently.

- **Breaking:** Write `onValueInvalid` reasons in kebab-case, like every change reason: `range-overflow` and
  `invalid-tag`.

- **Breaking:** Rename `api.atMax` to `api.isAtMax`, matching number-input and splitter.

- **Breaking:** Remove a single tag with `api.removeValue(value)`. `api.clearValue()` now only removes every tag; it
  used to take an item id.

- **Breaking:** Remove `api.setValueAtIndex` and `api.clearInputValue`. Use `api.setValue(api.value.with(index, tag))`
  and `api.setInputValue("")`.

- **Breaking:** Rename `sanitizeValue` to `normalizeValue`, matching pin-input.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
