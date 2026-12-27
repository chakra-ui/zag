---
"@zag-js/password-input": patch
---

- Fix the visibility trigger moving focus to the input when the input wasn't focused.
- Turn `autocomplete` off while the password is visible, and restore it when masked.
- Turn `autocorrect` off, so a visible password isn't changed while typing.
