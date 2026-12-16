---
"@zag-js/number-input": patch
---

- Stop calling `onValueInvalid` with `rangeUnderflow` when the value moves back into the `min`/`max` range
- When a typed value is clamped on blur, call `onValueInvalid` with the typed value and its reason before clamping it,
  instead of with the clamped value and `rangeUnderflow`
