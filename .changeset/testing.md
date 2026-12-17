---
"@zag-js/testing": patch
---

- Fix model actions and reads failing when the component renders after page load.
- Add `release: false` to drags and `releasePointer()`, to check a gesture mid-drag.
- Add scheduler model helpers for dropping on a day, resource or all-day cell, selecting slots, recurring series, views,
  the drag preview and announcements.
