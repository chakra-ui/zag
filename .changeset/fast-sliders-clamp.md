---
"@zag-js/slider": patch
---

- Fix the slider value staying outside the range when `min` or `max` changes. The value is clamped to the new range and
  `onValueChange` fires with it, with `reason: "script"`.
