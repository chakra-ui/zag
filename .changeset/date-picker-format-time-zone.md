---
"@zag-js/date-picker": patch
---

- Fix `api.format()` using the host's time zone instead of the picker's `timeZone`. With the default `UTC` zone, hosts
  west of UTC got the previous day, or the previous month on the 1st.
