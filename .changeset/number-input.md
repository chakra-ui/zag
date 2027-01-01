---
"@zag-js/number-input": patch
---

- Accept a decimal point in locales that use a comma and don't group with a point. `10.5` was read as 105 in `sv-SE`.
