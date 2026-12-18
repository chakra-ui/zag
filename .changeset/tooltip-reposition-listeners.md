---
"@zag-js/tooltip": patch
---

- Fix a tooltip with several triggers and a controlled `triggerValue` staying at a previous trigger after it switches.
  Repositioning on a trigger change no longer leaves listeners behind that move it back.
