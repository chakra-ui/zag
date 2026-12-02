---
"@zag-js/date-input": patch
---

- Fix `ZonedDateTime` values being shown in the `timeZone` prop's zone instead of their own. `timeZone` now only applies
  to values without a zone.
