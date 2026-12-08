---
"@zag-js/dialog": major
---

- **Breaking:** Replace `trapFocus` and `preventScroll` with `modal`. `modal: "trap-focus"` traps focus without locking
  scroll or blocking the page.

  ```diff
  - trapFocus: true, preventScroll: false
  + modal: "trap-focus"
  ```

  ```ts
  modal: true // trap focus, lock scroll, block outside pointers, hide the page with `inert` (default)
  modal: "trap-focus" // trap focus only; the page stays scrollable and usable
  modal: false // no focus trap or scroll lock
  ```

- Make the page outside a modal dialog `inert` instead of `aria-hidden`, falling back to `aria-hidden` where `inert`
  isn't supported.

- Keep `persistentElements` usable while the page outside is inert.

- **Breaking:** Focus the content when `initialFocusEl` returns `false` on a modal dialog, since the page behind it is
  now inert.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level. Without it, the owner is the
  popup holding the trigger that opened it, so a portalled child no longer depends on render order.

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
  `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function asked on
  each attempt with its `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape
  through.

  ```diff
  - closeOnInteractOutside: false,
  - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
  + dismissable: (details) => !dirty && details.reason !== "interact-outside",
  ```

- Report `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

- **Breaking:** Remove `ids.closeTrigger`, which had no effect. Close triggers carry no `id`, so several can be
  rendered.

- **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.
- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.
- Focus the content instead of its first control when a tap on the trigger opens it, so the on-screen keyboard doesn't
  open. `initialFocusEl` still wins.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
