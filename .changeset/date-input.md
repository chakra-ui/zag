---
"@zag-js/date-input": minor
---

- Block the form submit while a date is partly filled, and focus the empty segment.

- Add support for pasting a full date the way the locale writes it, such as `12/25/2024`.

- Fix Enter not submitting the form, or submitting the previous date while a segment is still being typed.

- Fix pasting changing a read-only date, resetting the time, or ignoring the field's calendar.

- Fix typing a separator, such as `1/5/2024`, not moving to the next segment.

- Fix a typed day being lowered before the month or year is typed, such as `31/01` over a date in February.

- Fix typing and deleting digits in locales with their own numerals, such as Arabic and Persian.

- Fix typing AM/PM or the era when the labels start with the same letter, such as `ÖÖ` and `ÖS` in Turkish.

- Fix text from an input method, such as a Korean keyboard, leaving stray letters or changing the date before it's
  confirmed.

- Fix Backspace doing nothing on virtual keyboards.

- Fix `00` being ignored after an empty field switches to a 24-hour clock.

- Fix focus getting lost or landing on the wrong segment when the era changes or is cleared with Backspace.

- Fix ArrowLeft and ArrowRight doing nothing in a read-only field.

- Fix clearing or completing the start date of a range clearing the end date, and a crash when only the end date is set.

- Fix the input keeping a typed date that a controlled `value` refuses.
