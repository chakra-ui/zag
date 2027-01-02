---
"@zag-js/slider": patch
---

- Sort values passed out of order.

- Fix `api.setValue` limiting each thumb by the old position of its neighbours, so `[20, 40]` set to `[60, 80]` ended up
  as `[40, 80]`.

- Fix `api.setValue` throwing when given more values than there are thumbs.

- Fix `value` and `defaultValue` moving both thumbs, or throwing, when they're closer than `minStepsBetweenThumbs`. Only
  the thumb that needs to move does.

- Fix `onValueChangeEnd` not firing in React when a controlled slider changes from a timeout or promise. It reports the
  last value sent to `onValueChange`, even if the parent ignores or adjusts it.

- Fix the slider still looking focused after it's disabled while focused.

- Fix the slider still looking focused, or staying in a drag, after its active thumb is disabled.
