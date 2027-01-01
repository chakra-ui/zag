---
"@zag-js/date-picker": patch
---

- Make Enter in the input submit the form. If the typed date is invalid or not allowed, Enter corrects the input first.

- Add Alt + ArrowDown in the input to open the calendar on the typed date, with `arrow-key` as the change `reason`.

- Make Page Up and Page Down move a year in the month view and a decade in the year view.

- Fix text that isn't a date selecting the focused day. The input goes back to the selected date, or to empty.

- Fix the input keeping a typed date or a clear that a controlled `value` refuses, and showing "undefined" after Enter.

- Fix the selected date changing on blur in `it-CH` and `te`, and typed dates without the year suffix in `bg` and `mk`.

- Fix leaving a month or year picker's input saving today's day instead of the 1st.

- Fix months that contain `min` or `max` being disabled, and month and year pickers choosing a date before `min`.

- Fix the calendar staying on the old month when a controlled `value` changes or the form resets.

- Fix arrow keys after clicking a new range start or a day outside the month.

- Fix a range calendar with one month showing it twice, like "June 2024 - June 2024".

- Fix the title and accessible name leaving out the second month when a single date calendar shows two.

- Fix the week number being one behind when the week starts on Sunday, Saturday or Friday, as in `en-US`.

- Fix focus moving to the wrong place after a click outside when something else happens before a controlled `open`
  changes.
