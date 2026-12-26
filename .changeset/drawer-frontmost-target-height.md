---
"@zag-js/drawer": patch
---

- Fix `--drawer-frontmost-height` following the frontmost drawer's height while it is still transitioning, which made
  the drawers behind it settle late.
