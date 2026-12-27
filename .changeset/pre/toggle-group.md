---
"@zag-js/toggle-group": minor
---

- Add a `toolbar` prop. Pass the toolbar's api and merge its `getItemProps` on each item; the toolbar then owns focus
  and the arrow keys.

- Fix the arrow keys, Home and End landing on hidden items.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix two tab stops, or none, after the focused item is removed, renamed or disabled.
