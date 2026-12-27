---
"@zag-js/utils": patch
---

- Show invalid dates as `Invalid Date` in the JSON tree instead of throwing.

- Fix the JSON tree throwing on a `stack` property that isn't a string.

- Fix the JSON tree throwing on objects whose `constructor` is named like a typed array.

- Fix the JSON tree throwing on map keys without a prototype, and on React element props that can't become a string.
