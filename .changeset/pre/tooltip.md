---
"@zag-js/tooltip": patch
---

- Fix a tooltip snapping back to a previous trigger after a controlled `triggerValue` switches.

- Fix a tooltip not following its trigger after a controlled `triggerValue` switches while open.

- Fix non-interactive tooltips blocking clicks on the elements under them.

- Fix a controlled tooltip opening on its own when the pointer moves to it straight from another open tooltip. It now
  calls `onOpenChange` and waits for the `open` prop.

- Fix a tooltip opened by focus and then dismissed reopening when the pointer moves inside the trigger.

- Fix an outer tooltip opening while the pointer or focus is on a nested tooltip's trigger. Triggers get
  `data-tooltip-disabled` when their tooltip is disabled, so the outer one shows instead.

- Fix a tooltip reopening when a popup closes and returns focus to its trigger.

- Fix a tooltip staying open after its trigger is removed. It closes with the new `trigger-removed` reason.

- Fix `onOpenChange` reporting a close for a tooltip that never opened.

- Fix hover not opening a tooltip from another trigger after `Esc` closed it with the pointer on its content.

- Fix `Esc` closing both a tooltip and the popup under it. The first press now closes only the tooltip.
