---
"@zag-js/drawer": major
---

- **Breaking:** Replace `trapFocus` and `preventScroll` with `modal`. `modal: "trap-focus"` traps focus without locking
  scroll or blocking the page.

  ```diff
  - trapFocus: true, preventScroll: false
  + modal: "trap-focus"
  ```

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
  `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function given the
  `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape and swipe through.

  ```diff
  - closeOnInteractOutside: false,
  - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
  + dismissable: (details) => !dirty && details.reason !== "interact-outside",
  ```

- **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.

- **Breaking:** Focus the content when `initialFocusEl` returns `false` on a modal drawer, since the page behind is
  inert.

- **Breaking:** Remove `ids.closeTrigger`, which had no effect.

- Add keyboard support to the grabber when there are several snap points: press to step, arrow keys, Home and End, with
  a `translations.grabber` label.

- Add CSS variables to the content and backdrop, and `data-snap-point` on the content and grabber.

  | Variable            | Value                                                          |
  | ------------------- | -------------------------------------------------------------- |
  | `--drawer-progress` | 0 to 1 as the drawer opens                                     |
  | `--drawer-dim`      | 0 to 1 for the backdrop, easing off during a swipe to close    |
  | `--drawer-expand`   | 0 to 1 as the drawer moves between its two largest snap points |
  | `--drawer-stack`    | how many drawers are open on top of this one                   |

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

- Add `persistentElements`: elements that don't count as outside and stay usable while the drawer is modal.

- Add `reason` to `onSnapPointChange` details: `swipe`, `grabber-click`, `keyboard` or `script`.

- Add `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Let `data-swipe-ignore` keep a drawer from swiping, alongside `data-no-drag`.

- Keep a non-modal drawer open on outside click by default.

- Make the page outside a modal drawer `inert` instead of `aria-hidden`, where supported.

- Focus the content instead of its first control when a tap opens it, so the on-screen keyboard stays closed.

- Fix the backdrop clearing at once when a swipe closes the drawer, and lightening when pulled further open.

- Fix a fast swipe's speed carrying over to the next open or snap.

- Fix the documented defaults of `swipeVelocityThreshold` (500) and `closeThreshold` (0.5).

- Fix `getContentProps({ draggable: undefined })` turning off content dragging; only `false` does.

- Fix touch scrolling in the content when `preventDragOnScroll` is `false`.

- Fix the content and backdrop keeping `will-change` while idle.
