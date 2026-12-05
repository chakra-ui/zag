---
"@zag-js/drawer": patch
---

- Fix the drawer content and backdrop keeping `will-change` while idle, so the content is no longer promoted to its own
  layer or skipped in full-page screenshots.
