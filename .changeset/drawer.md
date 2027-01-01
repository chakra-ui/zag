---
"@zag-js/drawer": patch
---

- Fix `api.setTriggerValue` opening the drawer, and doing nothing while it's open. It now only changes the active
  trigger. To open the drawer as well, call `api.setOpen(true)` after it.

- Fix a controlled drawer staying out of place when its owner refuses a swipe. If `open` hasn't changed by the next
  frame, the drawer goes back to where it was.

- Fix the drawer closing before it's dragged halfway after `swipeDirection` changes to another axis while it's open.

- Fix the wheel and scrollbar not working beside a drawer whose positioner scrolls.
