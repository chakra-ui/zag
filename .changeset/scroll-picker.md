---
"@zag-js/scroll-picker": minor
---

- Add the scroll picker machine. Native scroll snapping does the motion; the machine adds the spinbutton semantics,
  keyboard, typeahead, mouse dragging, disabled items, change reasons and form support.
- Fix a quick drag that fired `onValueChange` more than once, or came to rest on a different item than it reported.
- Fix a picker that stopped short of a value set from code when the browser dropped its smooth scroll.
- Fix the arrow keys stepping from the old target after a drag that grabbed the picker mid-glide.
- Fix a scroll that stops on a disabled item settling past it, instead of on the enabled item it leans toward.
- Fix a picker that mounted hidden showing the first item, instead of its value, once it's shown.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
