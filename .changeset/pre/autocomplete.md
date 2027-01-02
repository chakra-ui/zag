---
"@zag-js/autocomplete": patch
---

- Make `autoHighlight` highlight nothing once the text is emptied, so `Enter` submits an empty field.

- Fix a form reset keeping the typed text instead of restoring the initial value.

- Fix text composed with an input method, such as Japanese or Chinese, being lost when the component re-renders.

- Fix choosing a suggestion changing the value when the field becomes read-only while the list is open.

- Fix the list staying scrolled down while typing with `autoHighlight`.

- Fix the list staying open when Tab leaves the page.

- Fix focus moving to the wrong place after a click outside when something else happens before a controlled `open`
  changes, like new results.

- Fix the separator breaking the listbox's accessibility tree by giving it `role="presentation"`.
