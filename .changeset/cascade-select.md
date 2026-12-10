---
"@zag-js/cascade-select": major
---

- Speed up rendering by reusing visible rows until the collection or expanded values change.

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Fix selecting an item in an open cascade select after its enclosing fieldset becomes disabled.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onValueChange` and `onHighlightChange` details.
- Call `onValueChange` and `onHighlightChange` only when the value changes, and call `onValueChange` when the parent
  form is reset.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Add `initialFocusEl` and `finalFocusEl` to choose where focus goes when the popup opens and closes.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(cascadeSelect.machine, { id, field: fieldApi })
  ```

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Fix the list jumping to the top while its exit animation plays. It now resets when the list opens again.
