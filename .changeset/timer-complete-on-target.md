---
"@zag-js/timer": patch
---

- Fix the timer staying in the running state for one more interval after reaching its target. `onComplete` now fires on
  the tick that reaches the target.
