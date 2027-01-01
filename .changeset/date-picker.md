---
"@zag-js/date-picker": minor
---

- **Breaking:** Move `name` to a hidden input that submits the date as ISO, like `2026-12-25`.

  ```diff
    <input {...api.getInputProps()} />
  + <input {...api.getHiddenInputProps()} />
  ```

- **Breaking:** Keep typed text that can't be selected, mark the input invalid and block the submit, instead of moving
  the date to `min` or `max` or going back to the last one.

- **Breaking:** Keep a `value` or `defaultValue` outside `min` and `max`, and mark the picker invalid.

- Add `api.getInputError()` for the message, `onValueInvalid` for the reason, and `translations.invalidDate` for the
  text.

- Add `api.getFormatHint()`, like `mm/dd/yyyy`.

- Add support for typing dates with month names, other separators, and years with an era.

- Fix pasting or typing an ISO date like `2024-01-15` not selecting that day.

- Fix letters being blocked in the input when a custom `parse` accepts them.

- Improve rendering speed by working out the visible month and the date formatters once per render.

- Make Enter in the input submit the form.

- Add Alt + ArrowDown in the input to open the calendar on the typed date, with `arrow-key` as the change `reason`.

- Make Page Up and Page Down move a year in the month view and a decade in the year view.

- Fix the input keeping a typed date or a clear that a controlled `value` refuses, and showing "undefined" after Enter.

- Fix the selected date changing on blur in `it-CH` and `te`, and typed dates without the year suffix in `bg` and `mk`.

- Fix leaving a month or year picker's input saving today's day instead of the 1st.

- Fix months that contain `min` or `max` being disabled, and month and year pickers choosing a date before `min`.

- Fix the calendar staying on the old month when a controlled `value` changes or the form resets.

- Fix the calendar reopening on the last browsed month when no date is selected. It opens on `defaultFocusedValue` or
  today.

- Fix arrow keys after clicking a new range start or a day outside the month.

- Fix a range calendar with one month showing it twice, like "June 2024 - June 2024".

- Fix the title and accessible name leaving out the second month when a single date calendar shows two.

- Fix the week number being one behind when the week starts on Sunday, Saturday or Friday, as in `en-US`.

- Fix focus moving to the wrong place after a click outside when something else happens before a controlled `open`
  changes.
