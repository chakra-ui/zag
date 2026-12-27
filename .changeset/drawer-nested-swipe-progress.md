---
"@zag-js/drawer": patch
---

- Add `--drawer-swipe-progress` to the content, so stacked drawers can follow a drag on the drawer in front.
- Add `data-nested-drawer-present` to the content while a drawer is in front of it, and until it's back to its own
  height.
- Keep `--drawer-height` at the drawer's own height while it's stacked, so it can animate back to it.
