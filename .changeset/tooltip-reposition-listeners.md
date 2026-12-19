---
"@zag-js/tooltip": patch
---

- Fix a tooltip with several triggers and a controlled `triggerValue` staying at a previous trigger after it switches.
  Repositioning on a trigger change no longer leaves listeners behind that move it back.
- Fix a tooltip not following its trigger after a controlled `triggerValue` switches while it's open. Resize, scroll and
  layout tracking now move to the new trigger right away.
