---
"@zag-js/toolbar": minor
---

- Stop setting an `id` on items, so a composed menu, select, tooltip or number input keeps its own id and its label and
  ARIA references stay correct. Composing no longer needs `ids`; drop `ids: { trigger: api.getItemId(value) }`.
- Add `api.focus(value)` to focus an item, such as from a keyboard shortcut. It replaces
  `document.getElementById(api.getItemId(value))?.focus()`.
- Remove `api.getItemId`, `ids.item` and `ItemState.id`.
