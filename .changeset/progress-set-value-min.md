---
"@zag-js/progress": patch
---

Fix `api.setValue` and `api.setToMin` clamping to `0` instead of `min`. A progress with a negative `min` can now reach
it, and a value below a positive `min` no longer shows a negative percent.
