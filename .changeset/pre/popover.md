---
"@zag-js/popover": minor
---

- Add `disabled` to `getTriggerProps`, so a trigger can't open the popover.

- Stop opening the popover from a trigger with `aria-disabled` or `data-disabled`, like one in a disabled toolbar.

- Close the popover on Android's Back. Set `dismissable: false` to let Back navigate.

- Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.

- Fix the content not following a new trigger after switching triggers while open.
