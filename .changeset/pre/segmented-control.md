---
"@zag-js/segmented-control": minor
---

- Add a `toolbar` prop. Pass the toolbar's api and merge its `getItemProps` on each item; the toolbar's arrow keys then
  move across the segments without selecting.

- Fix the arrow keys, Home and End landing on hidden items.
