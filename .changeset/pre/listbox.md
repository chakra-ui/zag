---
"@zag-js/listbox": minor
---

- Set `aria-orientation` so horizontal listboxes are announced correctly.

- Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item.

- Move `highlightOnHover` from `getItemProps` to the machine, and turn it on by default. Set it to `false` for the v1
  behavior.

- Fix focusing the list highlighting a selected item that is disabled.

- Fix Enter choosing or removing a highlighted item that is disabled.

- Fix the arrow keys jumping to the first or last item when the highlighted item becomes disabled.
