---
"@zag-js/cascade-select": major
---

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `initialFocusEl` and `finalFocusEl` to choose where focus goes when the popup opens and closes.

- Add `reason` to `onValueChange` and `onHighlightChange` details.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Call `onValueChange` and `onHighlightChange` only when the value changes, and call `onValueChange` on form reset.

- Fix selecting an item after its enclosing fieldset becomes disabled.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Fix the list jumping to the top while its exit animation plays.

- Speed up rendering by reusing visible rows until the collection or expanded values change.
