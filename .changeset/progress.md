---
"@zag-js/progress": major
---

- **Breaking:** Remove `defaultValue`, `onValueChange`, `api.setValue`, `api.setToMin` and `api.setToMax`. Pass `value`
  from your own state.

- Fix a `NaN` percent when `min` equals `max`.
