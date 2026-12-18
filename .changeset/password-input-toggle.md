---
"@zag-js/password-input": patch
---

- Give the password visibility toggle a stable accessible name and announce its state with `aria-pressed`. Custom
  translation callbacks always receive `false`.
- Turn autocomplete off while the password is visible and restore the configured hint when it is masked again.
