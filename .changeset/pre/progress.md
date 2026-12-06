---
"@zag-js/progress": major
---

- Fix a `NaN` percent when `min` equals `max`.
- Remove `defaultValue`, `onValueChange`, `api.setValue`, `api.setToMin` and `api.setToMax`. Progress only displays a
  value, so pass `value` from your own state.
