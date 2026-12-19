---
"@zag-js/menu": minor
---

- Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item, including in
  submenus. A submenu the pointer opens leaves focus on its trigger item, and a menu with a filter input keeps focus in
  the input.
- Fix hovering parent items doing nothing after a submenu closed while the pointer rested on its trigger.
- Fix focus falling to the page when the focused item is removed, hidden or made inert while the menu is open.
