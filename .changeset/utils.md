---
"@zag-js/utils": patch
---

- Fix float noise in range slider thumb bounds, such as `0.30000000000000004` from `0.1 + 0.2`, leaking into snapped
  values.

- Fix `getDateRangePreset` week presets ignoring the `startOfWeek` argument, which is new and optional.
