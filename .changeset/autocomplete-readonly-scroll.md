---
"@zag-js/autocomplete": patch
---

- Fix choosing a suggestion changing the value when the field becomes read-only while the list is open.
- Fix the list staying scrolled down while typing with `autoHighlight`.
- Make `autoHighlight` highlight nothing once the text is emptied, so `Enter` submits an empty field.
