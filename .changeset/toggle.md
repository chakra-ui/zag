---
"@zag-js/toggle": major
---

- **Breaking:** Change `onPressedChange` to receive a details object, `{ pressed }`, like the other machines' change
  callbacks.

  ```diff
  - onPressedChange(pressed) { setPressed(pressed) }
  + onPressedChange(details) { setPressed(details.pressed) }
  ```

- Add the `PressedChangeDetails` type.
