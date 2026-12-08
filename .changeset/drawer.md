---
"@zag-js/drawer": major
---

- **Breaking:** Replace `trapFocus` and `preventScroll` with `modal`. `modal: "trap-focus"` traps focus without locking
  scroll or blocking the page.

  ```diff
  - trapFocus: true, preventScroll: false
  + modal: "trap-focus"
  ```

- Keep a non-modal drawer open on outside click by default, like dialog.

- Add keyboard support to the grabber when there are several snap points: press to step, arrow keys, Home and End, with
  a `translations.grabber` label.

- Add CSS variables to the content and backdrop for motion tied to the drawer's position, and `data-snap-point` on the
  content and grabber.

  | Variable            | Value                                                          |
  | ------------------- | -------------------------------------------------------------- |
  | `--drawer-progress` | 0 to 1 as the drawer opens                                     |
  | `--drawer-dim`      | 0 to 1 for the backdrop, easing off during a swipe to close    |
  | `--drawer-expand`   | 0 to 1 as the drawer moves between its two largest snap points |
  | `--drawer-stack`    | how many drawers are open on top of this one                   |

  ```css
  [data-drawer-backdrop] {
    opacity: var(--drawer-dim);
  }
  ```

- Let `data-swipe-ignore` keep a drawer from swiping, alongside `data-no-drag`.

- Fix the backdrop clearing at once when a swipe closes the drawer, and lightening when it's pulled further open.

- Fix a fast swipe's speed carrying over to the next open or snap, and the documented defaults of
  `swipeVelocityThreshold` (500) and `closeThreshold` (0.5).

- Make the page outside a modal drawer `inert` instead of `aria-hidden`, falling back to `aria-hidden` where `inert`
  isn't supported.

- **Breaking:** Focus the content when `initialFocusEl` returns `false` on a modal drawer, since the page behind it is
  now inert.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level. Without it, the owner is the
  popup holding the trigger that opened it, so a portalled child no longer depends on render order.

- Add `persistentElements`: elements that don't count as outside and stay usable while the drawer is modal.

- **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
  `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function asked on
  each attempt with its `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape
  and swipe through.

  ```diff
  - closeOnInteractOutside: false,
  - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
  + dismissable: (details) => !dirty && details.reason !== "interact-outside",
  ```

- Report `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

- **Breaking:** Remove `ids.closeTrigger`, which had no effect. Close triggers carry no `id`, so several can be
  rendered.

- Add `reason` to `onSnapPointChange` details: `swipe`, `grabber-click`, `keyboard` or `script`.

- **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.
- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Fix `getContentProps({ draggable: undefined })` turning off content dragging; only `false` does.
- Focus the content instead of its first control when a tap on the trigger opens it, so the on-screen keyboard doesn't
  open. `initialFocusEl` still wins.

- Fix touch scrolling in the content when `preventDragOnScroll` is `false`: a drag away from closing scrolls the content
  again.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
