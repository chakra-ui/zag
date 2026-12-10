---
"@zag-js/angle-slider": patch
---

- Add PageUp and PageDown, and make ArrowUp increase the angle like other sliders.

- Fix large steps leaving the step grid.

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Add `reason` to `onValueChange` and `onValueChangeEnd` details: `track-click`, `drag`, `keyboard` or `script`.

- Hide the focus ring when a click or drag focuses the thumb.

- Fire `input` on the hidden input when the value changes.

- Fix float noise in the value with a fractional `step`, like `120.25999999999999deg` instead of `120.26deg`.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
