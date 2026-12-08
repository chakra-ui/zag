---
"@zag-js/navigation-menu": major
---

- **Breaking:** Place the shared viewport with the positioner: below the open item's trigger in a horizontal menu, and
  on its inline-end side in a vertical one. It flips and slides to stay on screen, and glides between triggers when the
  positioner's `transform` has a transition. `getViewportPositionerProps()` must wrap `getViewportProps()`.

- **Breaking:** Remove `--viewport-x` and `--viewport-y`. Remove inset, translate and margin rules from the viewport and
  positioner styles; set `positioning.gutter` for the gap. The positioner sets `--viewport-width` and
  `--viewport-height` to the active content's size plus the viewport's border, so give the viewport
  `box-sizing: border-box`.

  ```diff
  - [data-navigation-menu-viewport] { margin-top: 15px; translate: var(--viewport-x) 0; }
  + [data-navigation-menu-viewport] { position: absolute; top: 0; left: 0; box-sizing: border-box; }
  + [data-navigation-menu-viewport-positioner] { transition: transform 300ms ease; }
  ```

- **Breaking:** Move `--trigger-x`, `--trigger-y`, `--trigger-width` and `--trigger-height` from the root to the
  indicator, measured within the indicator's positioned parent. The indicator now lines up wherever it's rendered, like
  outside the list or inside a content panel.

- **Breaking:** Mark a fresh open with `data-instant` on the indicator, viewport positioner and viewport, instead of an
  inline `transition: none`. Add `[data-instant] { transition: none; }` to keep them from animating in from the last
  position.

- Remove the unused `data-uid` and `data-trigger-proxy-id` from the trigger, and `data-trigger-id` from the trigger
  proxy.

- Add `data-orientation` to the trigger and link.

- Add `positioning` to change the viewport's placement, gap or anchor. `positioning.placement` takes precedence over
  `align`.

- Add `data-placement` and `data-side` to the viewport positioner, to pin the viewport to the trigger-facing edge. On
  the top and left sides, the positioner keeps that edge in place while it resizes.

- Fix the viewport's stacking order: the layer index now applies to the positioner.

- Fix keyboard focus moving into the viewport before it's placed.

- Switch an open menu to another trigger at once when the pointer moves along the list. A trigger crossed on the way to
  the viewport is skipped, unless the pointer stops on it.

- Open a closed menu with ArrowDown on its trigger (ArrowRight when vertical, ArrowLeft in RTL) and focus its first
  link. The `arrow-key` change reason reports it.
- Move between a panel's links with any arrow key, whatever the menu's orientation.
- Keep a trigger closed after a click closes it, until the pointer leaves it.
- Fix a menu closing when another open menu or popup on the page closes.
- Keep a menu open when its trigger is clicked right after hover opens it; a later click closes it. Enter and Space
  still close it.

- Keep the menu open while the pointer crosses between the open trigger and the viewport, by any path, and reopen it at
  once when the pointer comes back while it animates out or within 300ms of closing.

- Change the `openDelay` and `closeDelay` defaults from 200ms and 300ms to 50ms.

- Open a closed menu only once the pointer rests on a trigger for `openDelay`, so moving past the triggers doesn't open
  it.

- Add `api.clearValue(reason?)` to close the menu from code; focus inside the panel returns to its trigger.
  `setValue("")` now closes the same way.

- Add `api.focus(value?)` to focus an item's trigger.

- Support rendering the viewport positioner in a portal: keyboard focus, Tab order and late-mounting panels now work
  when the viewport is outside the root.

- Fix `ids.root`, `ids.list` and `ids.viewport` being ignored.

- Close on pointer leave only when the pointer opened the menu. A menu opened by a press, by keyboard or by default
  stays open until dismissed, and focus inside the panel keeps it open.

- Open on hover with a pen, too.

- Fix a panel that mounts after the menu opens never closing on Escape or an outside press.

- Fix the viewport jumping at the end of a switch when the outgoing content finished its exit animation first.

- Fix the viewport fading out empty on close; the closing panel now stays until the viewport has exited.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
