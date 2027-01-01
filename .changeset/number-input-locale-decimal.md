---
"@zag-js/number-input": patch
---

- Fix a decimal comma ending the number in locales like `sv-SE` and `de-DE` without `formatOptions`. `10,5` was read
  as 10.
- Fix a typed group separator ending the number without `formatOptions`. `1,234` was read as 1 in `en-US`.
- Accept a decimal point without `formatOptions` in locales that use a comma.
