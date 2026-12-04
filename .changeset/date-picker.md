---
"@zag-js/date-picker": minor
---

- Fix the view trigger's accessible name hiding its visible month or year. The `viewTrigger` translation is now its
  `aria-description`, and is omitted when there's no next view.

- Fix week numbers reading `53` instead of `1` for weeks starting in late December.

- Fix focus moving back to the trigger after a right-click outside.

- Compute each day's state once per render instead of twice.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level. Without it, the owner is the
  popup holding the trigger that opened it.

- Add `persistentElements`: elements that don't count as outside, so pressing them keeps the picker open.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onValueChange` details: `item-select`, `input-change`, `enter-key`, `input-blur`, `clear-trigger`,
  `script` or `form-reset`.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Add `initialFocusEl` and `finalFocusEl` to choose where focus goes when the calendar opens and closes.

- Fix the value not resetting with its form. It now goes back to `defaultValue`.

- Disable the picker inside a disabled `fieldset`.
