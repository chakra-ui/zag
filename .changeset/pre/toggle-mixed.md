---
"@zag-js/toggle": minor
---

- Add a mixed state: pass `"mixed"` to `pressed` or `defaultPressed` to show the toggle partly pressed, like Bold over a
  partly bold selection. It sets `aria-pressed="mixed"` and `data-mixed`, and `api.mixed` reads it. A press makes it
  pressed, and a press never makes it mixed.
