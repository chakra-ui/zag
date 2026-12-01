---
"@zag-js/date-input": patch
---

Fix `ZonedDateTime` values being shown in the `timeZone` prop (default `"UTC"`) instead of their own zone. `timeZone` now only applies to values without a zone.
