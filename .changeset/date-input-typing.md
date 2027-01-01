---
"@zag-js/date-input": patch
---

- Fix typing a separator, such as `1/5/2024`, not moving to the next segment.

- Fix a typed day being lowered before the month or year is typed, such as `31/01` over a date in February.

- Fix typing and deleting digits in locales with their own numerals, such as Arabic and Persian.

- Fix Backspace doing nothing on virtual keyboards.

- Fix `00` being ignored after an empty field switches to a 24-hour clock.

- Fix Enter submitting the previous date while a segment is still being typed.

- Fix ArrowLeft and ArrowRight doing nothing in a read-only field.
