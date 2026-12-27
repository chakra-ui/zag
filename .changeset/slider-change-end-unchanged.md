---
"@zag-js/slider": patch
---

- Fix `onValueChangeEnd` firing when the value didn't change, like an arrow key at `max`.

- Fix `onValueChangeEnd` reporting the previous value in React after `api.setValue` in a timeout or promise.
