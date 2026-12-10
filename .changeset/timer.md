---
"@zag-js/timer": minor
---

- **Breaking:** Rename `api.progressPercent` to `api.progress`. It rises from 0 to 1 for a countdown too; use
  `1 - api.progress` for a draining bar.

- Fix completion landing one tick late.

- Fix starting a finished timer completing at once instead of beginning again from `startMs`.

- Fix `reset()` while running: it now returns to the start and stops. Use `restart()` to keep running.
