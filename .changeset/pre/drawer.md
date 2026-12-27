---
"@zag-js/drawer": patch
---

- Let nested content finish scrolling before the drawer takes over a swipe in RTL and reversed layouts.

- Let the drawer take over a swipe at a fractional-pixel scroll edge, such as at 125% zoom.

- Close the drawer on Android's Back. Set `dismissable: false` to let Back navigate.

- Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.

- Add `--drawer-swipe-progress` to the content, so stacked drawers can follow a drag on the drawer in front.

- Add `data-nested-drawer-present` to the content while a drawer is in front of it, and until it's back to its own
  height.

- Keep `--drawer-height` at the drawer's own height while it's stacked, so it can animate back to it.
