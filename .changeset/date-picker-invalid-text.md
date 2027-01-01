---
"@zag-js/date-picker": patch
---

- Fix text that isn't a date selecting the focused day. The input goes back to the selected date, or to empty.
- Fix leaving a month or year picker's input saving today's day instead of the 1st.
