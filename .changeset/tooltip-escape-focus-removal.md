---
"@zag-js/tooltip": patch
---

- Fix a tooltip reopening when a popup closes and returns focus to its trigger.
- Fix a tooltip staying open after its trigger is removed.
- Fix `onOpenChange` reporting a close for a tooltip that never opened.
- Fix Escape closing both a tooltip and the popup under it. The first press now closes only the tooltip.
