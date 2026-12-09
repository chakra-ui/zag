---
"@zag-js/scroll-picker": patch
---

- Fix quick mouse drags firing `onValueChange` multiple times or resting on an intermediate item due to stale drag
  `scrollend` events and premature scroll snapping while settling.
