---
"@zag-js/testing": patch
---

- `pressKey` takes combos like `"Shift+ArrowUp"` or `"ControlOrMeta+a"` in jsdom and happy-dom too, holding the
  modifiers on the key events. `"Shift+Tab"` moves focus backwards, and a shortcut doesn't type its letter.
- Add `unhoverTrigger` to `HoverCardModel` and `TooltipModel`, which moves the pointer off the trigger.
- Add `clickLabel` to `NumberInputModel`, `PinInputModel` and `TagsInputModel`.
- Add `fillInput` and `typeInInput` to `EditableModel`.
- Typing into an element focuses it first in jsdom and happy-dom, as in a browser.
