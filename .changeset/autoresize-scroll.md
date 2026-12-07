---
"@zag-js/auto-resize": patch
---

- Fix an autoresizing textarea moving the page while typing near the bottom of a scrolled page, most visible on phones
  and in Safari. Scroll positions are now restored after each measure, including scroll containers outside a shadow
  root.
- Fix a `max-height` set in `%` or `calc()` capping the textarea at the wrong height, or hiding text that should scroll.
- Fix each key press measuring the textarea twice. It now re-measures on width changes only, besides typing and value
  updates.
