---
"@zag-js/slider": major
---

- **Breaking:** Submit a range's values under `name`, instead of `name[]`.

- Add `scale` for log and custom scales. `"log"` gives each ratio the same length, for volume, frequency or zoom.

  ```ts
  scale: "log" // needs a positive min
  scale: { to: Math.sqrt, from: (position) => position ** 2 } // your own curve
  ```

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

- Add `data-readonly` to the slider parts and `readOnly` to `getRootState()`.

- Add a `hiddenInput` part to the hidden input.

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Hide the focus ring when a click or drag focuses a thumb.

- Fix `Home` and `End` landing off the step grid when `max - min` isn't a multiple of `step`.

- Fix the value staying outside the range when `min` or `max` changes. It's clamped and `onValueChange` fires with
  `reason: "script"`.
