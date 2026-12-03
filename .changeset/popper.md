---
"@zag-js/popper": minor
---

- Add `update` to the cleanup `getPlacement` returns, typed as `PlacementSession`, to compute the position again in
  order with automatic updates.

- Fix a computation that resolves after a newer one, or after cleanup, writing its position, arrow and middleware
  styles, including when `onComplete` cleans up or starts a newer one.

- Fix a custom `updatePosition` that settles after cleanup reporting `placed: true`.
