---
"@zag-js/date-picker": major
---

- **Breaking:** Replace `isDateUnavailable` with `unavailable`, which takes a date, a `{ start, end }` span,
  `{ weekday: [0, 6] }`, a function, or a list of these. The codemod renames it.

- **Breaking:** Rename `outsideDaySelectable` to `allowOutsideDaySelection`. The codemod renames it.

- **Breaking:** Keep `data-unavailable` for days blocked by `unavailable` and `data-disabled` for days outside `min` and
  `max`. Each day used to get both.

- **Breaking:** Point `data-range-start`, `data-range-end` and `data-in-range` at the hover preview while one is shown,
  and remove `data-hover-range-start` and `data-hover-range-end`. Use `data-in-hover-range` to style the preview apart.

- **Breaking:** Default `timeZone` to the browser's instead of `"UTC"`. Pass `timeZone: "UTC"` for the old behavior.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

- Add `persistentElements`: elements that don't count as outside, so pressing them keeps the picker open.

- Add `initialFocusEl` and `finalFocusEl` to choose where focus goes when the calendar opens and closes.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `reason` to `onValueChange` details: `item-select`, `input-change`, `enter-key`, `input-blur`, `clear-trigger`,
  `script` or `form-reset`.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `allowUnavailableInRange`. Otherwise a range can't span an unavailable date, and days that can't end the range are
  `aria-disabled` once the start is picked.

- Respect `unavailable` in typed dates, `api.setValue()` and presets, and mark the picker invalid when `value` or
  `defaultValue` holds an unavailable date. A preset that includes an unavailable date is disabled.

- Reset the value to `defaultValue` with its form, and disable the picker inside a disabled `fieldset`.

- Fire `input` on the input when a date is picked, so a surrounding field or form library sees it.

- Fix the view trigger's accessible name hiding its visible month or year. The `viewTrigger` translation is now its
  `aria-description`.

- Fix week numbers reading `53` instead of `1` for weeks starting in late December.

- Fix focus moving back to the trigger after a right-click outside.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Fix text typed into an empty input being cleared in Svelte when the input re-renders.

- Fix emptying one input of a range clearing the whole range.

- Fix a hydration mismatch on today's date. Pass the reader's `timeZone` to mark today in the server HTML.

- Compute each day's state once per render instead of twice.
