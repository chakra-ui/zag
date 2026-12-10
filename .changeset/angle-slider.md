---
"@zag-js/angle-slider": patch
---

- Add PageUp and PageDown, and make ArrowUp increase the angle like other sliders.

- Add `reason` to `onValueChange` and `onValueChangeEnd` details: `track-click`, `drag`, `keyboard` or `script`.

- Add a `hiddenInput` part to the hidden input, and fire `input` on it when the value changes.

- Fix large steps leaving the step grid, and float noise with a fractional `step` (`120.25999999999999deg`).

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Hide the focus ring when a click or drag focuses the thumb.
