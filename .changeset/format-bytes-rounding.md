---
"@zag-js/i18n-utils": patch
---

- Fix `formatBytes` showing values like `1,000 kB` instead of `1 MB` when rounding reaches the next unit.
- Fix `formatBytes` rounding away whole digits in binary units, so 1,023 KiB no longer shows as `1,020 kB`.
