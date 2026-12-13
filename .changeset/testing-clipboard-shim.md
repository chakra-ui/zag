---
"@zag-js/testing": patch
---

- `installDomShims` adds an in-memory `navigator.clipboard` when the environment has none, so `ClipboardModel` can see a
  copy succeed in jsdom.
- `installDomShims` runs `requestAnimationFrame` on the next task in jsdom. jsdom paces frames at 16ms, so a pointer
  leave sent right after a tooltip or hover card opened arrived before the machine was listening for it.
