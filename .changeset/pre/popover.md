---
"@zag-js/popover": major
---

- **Breaking:** Replace `autoFocus: false` with `initialFocusEl: false` and `restoreFocus: false` with
  `finalFocusEl: false`.

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
  `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function given the
  `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape through.

  ```diff
  - closeOnInteractOutside: false,
  - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
  + dismissable: (details) => !dirty && details.reason !== "interact-outside",
  ```

- **Breaking:** Remove `ids.closeTrigger`, which had no effect.

- Add `modal: "trap-focus"` to trap focus without locking scroll or blocking the page.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

- Add `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onTriggerValueChange` details: `trigger-click` or `script`.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Make the page outside a modal popover `inert` instead of `aria-hidden`, where supported. `persistentElements` stay
  usable.

- Focus the content when a fully modal popover opens with `initialFocusEl` set to or returning `false`.
