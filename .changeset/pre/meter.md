---
"@zag-js/meter": major
---

- Fix a `NaN` percent when `min` equals `max`.
- Remove `defaultValue`, `onValueChange`, `api.setValue`, `api.setToMin` and `api.setToMax`. A meter only displays a
  value, so pass `value` from your own state.
