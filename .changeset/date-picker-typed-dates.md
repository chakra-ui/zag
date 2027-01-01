---
"@zag-js/date-utils": patch
"@zag-js/date-picker": patch
---

- Fix pasting or typing an ISO date like `2024-01-15` selecting another day.
- Fix text that isn't a date selecting the focused day. The input goes back to the selected date, or to empty.
- Fix the year changing when leaving the input in locales with Buddhist years, like `th-TH`.
- Fix letters being blocked in the input when a custom `parse` accepts them.
- Add support for typing dates with month names, other separators, the locale's own digits, and years with an era.
- Improve rendering speed by working out today's date, the visible month and the date formatters once per render.
