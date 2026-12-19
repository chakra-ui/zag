---
"@zag-js/color-picker": patch
---

- Export `colorFormats`, the supported color formats, so format selects don't hard-code them.

- Add `modal` to block outside clicks and lock page scroll while the picker is open.

- Close the picker on Android's Back. Set `dismissable: false` to let Back navigate.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.
