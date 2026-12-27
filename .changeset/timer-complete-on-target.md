---
"@zag-js/timer": patch
---

- Fix `onComplete` firing one interval after the timer reaches its target.

- Fix `onTick` reporting the time from the previous tick in React.

- Fix starting a finished timer to start over instead of calling `onComplete` again.
