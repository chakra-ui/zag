---
"@zag-js/drawer": patch
---

- Fix the drawer content and backdrop keeping `will-change` while idle, so an open drawer is no longer pinned to its own
  layer or skipped in full-page screenshots.
