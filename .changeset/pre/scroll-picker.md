---
"@zag-js/scroll-picker": minor
---

- Add the scroll picker machine: native scroll snapping with spinbutton semantics, keyboard, typeahead, mouse dragging,
  disabled items, change reasons and form support.

- Add a `hiddenInput` part to the hidden input.

- Fix a quick drag firing `onValueChange` more than once, or resting on a different item than it reported.

- Fix the picker stopping short of a value set from code when the browser dropped its smooth scroll.

- Fix the arrow keys stepping from the old target after a drag that grabbed the picker mid-glide.

- Fix a scroll that stops on a disabled item settling past it instead of on the nearest enabled item.

- Fix a picker mounted hidden showing the first item instead of its value once shown.
