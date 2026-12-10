---
"@zag-js/navigation-menu": major
---

- **Breaking:** Place the shared viewport with the positioner: below the open trigger in a horizontal menu, on its
  inline-end side in a vertical one. It flips and slides to stay on screen, and glides between triggers when the
  positioner's `transform` has a transition. `getViewportPositionerProps()` must wrap `getViewportProps()`.

- **Breaking:** Remove `--viewport-x` and `--viewport-y`, and drop inset, translate and margin rules from the viewport
  and positioner; set `positioning.gutter` for the gap. `--viewport-width` and `--viewport-height` include the
  viewport's border, so give it `box-sizing: border-box`.

  ```diff
  - [data-navigation-menu-viewport] { margin-top: 15px; translate: var(--viewport-x) 0; }
  + [data-navigation-menu-viewport] { position: absolute; top: 0; left: 0; box-sizing: border-box; }
  + [data-navigation-menu-viewport-positioner] { transition: transform 300ms ease; }
  ```

- **Breaking:** Move `--trigger-x`, `--trigger-y`, `--trigger-width` and `--trigger-height` from the root to the
  indicator, measured within its positioned parent, so it lines up wherever it's rendered.

- **Breaking:** Mark a fresh open with `data-instant` on the indicator, viewport positioner and viewport, instead of an
  inline `transition: none`. Add `[data-instant] { transition: none; }` to keep them from animating in.

- Add `positioning` to change the viewport's placement, gap or anchor. `positioning.placement` takes precedence over
  `align`.

- Add `data-placement` and `data-side` to the viewport positioner, which keeps the trigger-facing edge in place while it
  resizes.

- Add `api.clearValue(reason?)` to close the menu from code, returning focus from the panel to its trigger.
  `setValue("")` closes the same way.

- Add `api.focus(value?)` to focus an item's trigger.

- Add `data-orientation` to the trigger and link.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Open a closed menu with ArrowDown on its trigger (ArrowRight when vertical, ArrowLeft in RTL) and focus its first
  link, with the `arrow-key` change reason.

- Move between a panel's links with any arrow key, whatever the menu's orientation.

- Change the `openDelay` and `closeDelay` defaults from 200ms and 300ms to 50ms.

- Open a closed menu only once the pointer rests on a trigger for `openDelay`, and open on hover with a pen too.

- Switch an open menu to another trigger at once when the pointer moves along the list, skipping a trigger crossed on
  the way to the viewport unless the pointer stops on it.

- Keep the menu open while the pointer crosses between the open trigger and the viewport, and reopen it at once when the
  pointer comes back while it animates out or within 300ms of closing.

- Close on pointer leave only when the pointer opened the menu. A menu opened by a press, keyboard or default stays open
  until dismissed, and focus inside the panel keeps it open.

- Keep a menu open when its trigger is clicked right after hover opens it; a later click, Enter or Space closes it.

- Keep a trigger closed after a click closes it, until the pointer leaves it.

- Support rendering the viewport positioner in a portal.

- Remove the unused `data-uid` and `data-trigger-proxy-id` from the trigger, and `data-trigger-id` from the trigger
  proxy.

- Fix `ids.root`, `ids.list` and `ids.viewport` being ignored.

- Fix the viewport's stacking order: the layer index now applies to the positioner.

- Fix keyboard focus moving into the viewport before it's placed.

- Fix a menu closing when another open menu or popup on the page closes.

- Fix a panel that mounts after the menu opens never closing on Escape or an outside press.

- Fix the viewport jumping at the end of a switch when the outgoing content finished its exit animation first.

- Fix the viewport fading out empty on close.
