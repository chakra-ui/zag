---
"@zag-js/menu": minor
---

- Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item, including in
  submenus. A filter input keeps focus.

- Close the menu on Android's Back, one submenu at a time. Set `dismissable: false` to let Back navigate.

- Fix parent items ignoring hover after a submenu closed under the pointer.

- Fix focus falling to the page when the focused item is removed, hidden or made inert.

- Fix the arrow keys, Home, End and typeahead landing on hidden items.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix the content not following a new trigger after switching triggers while open.

- Stop opening the menu from a trigger with `aria-disabled`.

- Add `highlightOnHover`, on by default. Set it to `false` so `data-highlighted` follows only the keyboard, and style
  the pointer with `:hover`.
