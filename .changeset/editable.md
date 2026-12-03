---
"@zag-js/editable": major
---

- Fix IME composition committing the value before the text is confirmed.

- **Breaking:** Remove `onPointerDownOutside` and `onFocusOutside`. `onInteractOutside` covers both, and its details
  hold `type`, `target` and `focusable` directly instead of under `event.detail`.

- Add `reason` to `onValueChange`, `onValueCommit`, `onValueRevert` and `onEditChange` details.
