---
"@zag-js/date-input": patch
---

- Fix typing AM/PM or the era when the labels start with the same letter, such as `ÖÖ` and `ÖS` in Turkish.

- Fix focus getting lost or landing on the wrong segment when the era changes or is cleared with Backspace.

- Fix stray letters left in a segment after typing with an input method, such as a Korean keyboard.

- Fix text from an input method changing the date before it's confirmed.
