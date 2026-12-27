---
"@zag-js/slider": patch
---

- Fix `End` setting the thumb to a value between steps when the range doesn't divide evenly by `step`.

- Fix arrow keys moving a range slider's thumb to a value between steps.

- Fix `Shift` + arrow and page keys not moving by exactly `largeStep`, or moving the thumb back near `max`.

- Fix pressing or dragging below stacked thumbs not moving the lower thumb.
