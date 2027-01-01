---
"@zag-js/date-input": patch
---

- Fix pasting changing a read-only date.

- Fix pasting a date resetting the time.

- Fix pasting a date ignoring the field's calendar.

- Add support for pasting a full date the way the locale writes it, such as `12/25/2024`.
