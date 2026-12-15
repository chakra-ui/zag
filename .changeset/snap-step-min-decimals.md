---
"@zag-js/utils": patch
---

- Fix `snapValueToStep` rounding values to the step's decimals only. With a fractional `min` (for example `min: 0.125`,
  `step: 0.5`) the slider now lands on `0.625` and `1.125` instead of `0.63` and `1.13`.
- Fix float noise in range slider thumb bounds, such as `0.30000000000000004` from `0.1 + 0.2`, leaking into snapped
  values.
