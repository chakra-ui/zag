---
"@zag-js/timer": minor
---

- **Breaking:** Rename `api.progressPercent` to `api.progress`. It now rises from 0 to 1 for a countdown too; use
  `1 - api.progress` for a bar that drains.
- Fix completion landing one tick late: the timer now stops and calls `onComplete` on the tick that reaches the target.
- Fix starting a finished timer: it begins again from `startMs` instead of completing at once.
- Fix `reset()` while running: it returns to the start and stops, as it does while paused. Use `restart()` to keep
  running.
