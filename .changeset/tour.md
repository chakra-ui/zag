---
"@zag-js/tour": major
---

- Add `targetTimeout` to set how long the tour waits for a step's target before ending with `not-found` (default
  3000ms).

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onInteractOutside`, `onPointerDownOutside` and
  `onFocusOutside` with `dismissable`: a boolean, or a function asked on each attempt with its `reason` and `target`.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- **Breaking:** Remove the `stepId` prop. It never moved the tour. Use `api.start(stepId)` to open at a step, and
  `onStepChange` to track it.

- Jump to the given step when `api.start(id)` is called while the tour is open.

- Start the tour at the given step when `api.setStep(id)` is called while the tour is closed.

- Fix `api.next()` and `api.previous()` wrapping between the last and first step.

- Fix `onStepChange` counting wait steps in `progress` and `complete`, so `progress` can't exceed 1.

- Fix dismissing on the last step reporting `completed` after `dismissed`. It now reports only `dismissed`.
