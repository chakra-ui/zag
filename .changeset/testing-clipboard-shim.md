---
"@zag-js/testing": patch
---

- `installDomShims` adds an in-memory `navigator.clipboard` when the environment has none, so `ClipboardModel` can see a
  copy succeed in jsdom.
- `installDomShims` runs `requestAnimationFrame` on the next task in jsdom. jsdom paces frames at 16ms, so a pointer
  leave sent right after a tooltip or hover card opened arrived before the machine was listening for it.
- `installDomShims` adds `document.elementFromPoint` returning `null` when the environment has none. A toast group
  hit-tests the pointer, which threw in jsdom.
- `selectOption` with keyboard input in `SelectModel` and `MenuModel` presses ArrowUp to reach an item above the
  highlighted one, and fails when the item can't be highlighted instead of pressing Enter on another item.
- Models skip pseudo-element styles in jsdom, which doesn't support them and logged an error each time.
