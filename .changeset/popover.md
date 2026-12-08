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

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onTriggerValueChange` details: `trigger-click` or `script`.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
