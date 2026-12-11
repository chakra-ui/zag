---
"@zag-js/popper": minor
---

- Add `update` to the cleanup `getPlacement` returns, typed as `PlacementSession`, to recompute the position in order
  with automatic updates.

- Export `getPlacementDetails`, which reads the side and alignment from a placement.

- Fix a stale computation, resolving after a newer one or after cleanup, writing its position, arrow and middleware
  styles.

- Fix a custom `updatePosition` that settles after cleanup reporting `placed: true`.

- Fix an aligned placement like `bottom-start` shifting off a small or zero-size anchor when there's no arrow element.

- Fix the arrow keeping the previous side's offset when the placement side changes.
