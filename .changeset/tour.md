---
"@zag-js/tour": major
---

- Add `targetTimeout` to set how long the tour waits for a step's target before ending with `not-found` (default
  3000ms).

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onInteractOutside`, `onPointerDownOutside` and
  `onFocusOutside` with `dismissable`: a boolean, or a function asked on each attempt with its `reason` and `target`.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.
