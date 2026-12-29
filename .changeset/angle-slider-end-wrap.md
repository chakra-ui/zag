---
"@zag-js/angle-slider": patch
---

- Fix <kbd>End</kbd> going to `359` when it isn't on the `step`. It now goes to the last step below 360.
- Fix `aria-valuemax` to match the highest angle the thumb can reach.
- Make the arrow and page keys wrap around the top, like dragging does.
