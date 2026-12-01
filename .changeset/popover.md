---
"@zag-js/popover": minor
---

- Accept `modal: "trap-focus"` to trap focus without locking scroll or blocking the page.

  ```ts
  modal: "trap-focus" // focus stays inside, the page stays scrollable and clickable
  ```

- Make the page outside a modal popover `inert` instead of `aria-hidden`, falling back to `aria-hidden` where `inert`
  isn't supported.

- Keep `persistentElements` usable while the page outside is inert.

- **Breaking:** Focus the content when a modal popover opens with `autoFocus: false` or `initialFocusEl` returning
  `false`, since the page behind it is now inert. A non-modal popover still leaves focus where it was.
