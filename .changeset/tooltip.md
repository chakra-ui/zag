---
"@zag-js/tooltip": patch
---

- Fix a tooltip snapping back to a previous trigger after a controlled `triggerValue` switches.

- Fix a tooltip not following its trigger after a controlled `triggerValue` switches while open.

- Fix non-interactive tooltips blocking clicks on the elements under them.

- Fix a controlled tooltip opening on its own when the pointer moves to it straight from another open tooltip. It now
  calls `onOpenChange` and waits for the `open` prop.
