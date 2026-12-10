---
"@zag-js/dialog": major
---

- **Breaking:** Replace `trapFocus` and `preventScroll` with `modal`: `true` (default) traps focus, locks scroll and
  makes the page `inert`; `"trap-focus"` only traps focus; `false` does neither.

  ```diff
  - trapFocus: true, preventScroll: false
  + modal: "trap-focus"
  ```

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
  `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function asked on
  each attempt with its `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape
  through.

  ```diff
  - closeOnInteractOutside: false,
  - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
  + dismissable: (details) => !dirty && details.reason !== "interact-outside",
  ```

- **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.

- **Breaking:** Focus the content when `initialFocusEl` returns `false` on a modal dialog.

- **Breaking:** Remove `ids.closeTrigger`, which had no effect. Close triggers carry no `id`, so several can be
  rendered.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

- Add `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Make the page outside a modal dialog `inert` instead of `aria-hidden`, keeping `persistentElements` usable.

- Focus the content instead of its first control when a tap on the trigger opens it, so the on-screen keyboard doesn't
  open.
