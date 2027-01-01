---
"@zag-js/collapsible": patch
---

- Fix `aria-expanded` staying `true` until the close animation ends.

- Fix a second `setOpen(false)` while closing skipping the animation, or calling `onExitComplete` twice.

- Fix content staying visible after closing when its exit animation is infinite or removed partway through.

- Fix find-in-page leaving a disabled collapsible's content visible, and ignoring changes to `disabled`.

- Fix hidden links being focusable when `collapsedHeight` or `collapsedWidth` is `0`.
