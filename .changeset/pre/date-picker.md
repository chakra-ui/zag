---
"@zag-js/date-picker": patch
---

- Fix `api.format()` using the host's time zone instead of the picker's `timeZone`, which could show the previous or
  next day.

- Fix the preset trigger's `aria-label` using the host's time zone and English-only dates. The dates passed to
  `translations.presetTrigger` are now formatted with the picker's `locale` and `timeZone`, such as "December 1, 2026".

- Fix the `thisWeek` and `lastWeek` range presets ignoring `startOfWeek`.
