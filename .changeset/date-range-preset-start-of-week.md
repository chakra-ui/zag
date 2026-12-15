---
"@zag-js/date-picker": patch
"@zag-js/date-utils": patch
---

Make the `thisWeek` and `lastWeek` range presets start on the picker's `startOfWeek`, so they select the same weeks the
calendar shows instead of always using the locale's first day of the week.
