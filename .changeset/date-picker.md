---
"@zag-js/date-picker": major
---

- Fix the view trigger's accessible name hiding its visible month or year. The `viewTrigger` translation is now its
  `aria-description`, and is omitted when there's no next view.

- Fix week numbers reading `53` instead of `1` for weeks starting in late December.

- Fix focus moving back to the trigger after a right-click outside.

- Fix text typed into an empty input being cleared in Svelte when the input re-renders, for example when `invalid`
  changes.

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

- **Breaking:** Replace `isDateUnavailable` with `unavailable`, which takes a date, a `{ start, end }` span,
  `{ weekday: [0, 6] }`, a function, or a list of these. The codemod renames it.

- **Breaking:** Keep `data-unavailable` for days blocked by `unavailable` and `data-disabled` for days outside `min` and
  `max`. Each day used to get both.

- **Breaking:** Rename `outsideDaySelectable` to `allowOutsideDaySelection`. The codemod renames it.

- **Breaking:** Point `data-range-start`, `data-range-end` and `data-in-range` at the hover preview while one is shown,
  and remove `data-hover-range-start` and `data-hover-range-end`. Use `data-in-hover-range` to style the preview apart.

- Respect `unavailable` in typed dates, `api.setValue()` and presets. A preset that includes an unavailable date is
  disabled.

- Keep a range from spanning an unavailable date. Once the start is picked, days that can't end the range are
  `aria-disabled`. Add `allowUnavailableInRange` to allow it.

- Mark the picker invalid when `value` or `defaultValue` holds an unavailable date.

- Fix emptying one input of a range clearing the whole range. The other end is kept.

- **Breaking:** Default `timeZone` to the browser's instead of `"UTC"`, so today and `valueAsDate` match the reader's
  day. Pass `timeZone: "UTC"` for the old behavior.

- Fix a hydration mismatch on today's date. Without a `timeZone`, today is marked after mount; pass the reader's
  `timeZone` to mark it in the server HTML.

- Fire `input` on the input when a date is picked, so a surrounding field or form library sees it.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(datePicker.machine, { id, field: fieldApi })
  ```

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
