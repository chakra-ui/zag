---
"@zag-js/hover-card": major
---

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
