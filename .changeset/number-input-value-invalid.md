---
"@zag-js/number-input": patch
---

- Fix `onValueInvalid` firing with `rangeUnderflow` when the value moves back into range.
- Fix `onValueInvalid` reporting the clamped value on blur instead of the typed one.
