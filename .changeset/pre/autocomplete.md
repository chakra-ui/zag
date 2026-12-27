---
"@zag-js/autocomplete": minor
---

- Close the list on Android's Back. Set `dismissable: false` to let Back navigate.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix tapping the trigger, an item or the clear trigger opening the on-screen keyboard. Touch now leaves focus where it
  is.

- Add `highlightOnHover`, on by default. Set it to `false` so `data-highlighted` follows only the keyboard, and style
  the pointer with `:hover`.
