---
"@zag-js/date-picker": patch
---

Fix the week number shown for a row of the day grid when the week does not start on Monday. The number was taken from the row's first day, so with a Sunday-first locale like `en-US` every row showed the previous ISO week (the row from Sunday 2024-12-29 to Saturday 2025-01-04 showed 52 instead of 1). It now comes from the middle day of the row, which is always in the ISO week that holds most of the row.
