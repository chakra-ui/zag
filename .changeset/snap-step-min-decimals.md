---
"@zag-js/utils": patch
---

- Fix `snapValueToStep` rounding values to the step's decimals only. With a fractional `min` (for example `min: 0.125`,
  `step: 0.5`) the slider now lands on `0.625` and `1.125` instead of `0.63` and `1.13`.
