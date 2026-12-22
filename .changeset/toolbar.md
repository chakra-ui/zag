---
"@zag-js/toolbar": minor
---

- Fix the arrow keys, Home and End landing on hidden or natively disabled items.

- Fix two tab stops, or none, after the focused item is removed, renamed or disabled.

- Stop setting an `id` on items, so composed triggers keep their own id. Drop `ids: { trigger: api.getItemId(value) }`.

- Add `api.focus(value)` to focus an item.

- Stop joining toggle group items on their own. Pass `toolbar: api` to the toggle group or segmented control, and merge
  `api.getItemProps({ value })` on each item.

- Remove `api.getItemId`, `ids.item` and `ItemState.id`.
