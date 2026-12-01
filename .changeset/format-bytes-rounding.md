---
"@zag-js/i18n-utils": patch
---

Fix issue where `formatBytes` returns values like `1,000 kB` instead of `1 MB` when rounding reaches the next unit.
