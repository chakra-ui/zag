---
"@zag-js/popover": major
---

- Accept `modal: "trap-focus"` to trap focus without locking scroll or blocking the page.

  ```ts
  modal: "trap-focus" // focus stays inside, the page stays scrollable and clickable
  ```

- Make the page outside a modal popover `inert` instead of `aria-hidden`, falling back to `aria-hidden` where `inert`
  isn't supported.

- Keep `persistentElements` usable while the page outside is inert.

- **Breaking:** Replace `autoFocus: false` with `initialFocusEl: false` and `restoreFocus: false` with
  `finalFocusEl: false`. Omit either setting to use its default behavior.
- Focus the content when a fully modal popover opens with `initialFocusEl` set to or returning `false`.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level. Without it, the owner is the
  popup holding the trigger that opened it, so a portalled child no longer depends on render order.
