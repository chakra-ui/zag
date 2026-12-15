---
"@zag-js/testing": patch
---

- Add `unhoverTrigger` to `HoverCardModel` and `TooltipModel`, `clickLabel` to `NumberInputModel`, `PinInputModel` and
  `TagsInputModel`, and `fillInput` and `typeInInput` to `EditableModel`.
- Add `unhover` to `Driver`. Custom drivers need to implement it.
- Accept key combos like `"Shift+ArrowUp"` and `"ControlOrMeta+a"` in `pressKey` in jsdom and happy-dom.
- Add `userEventInput` to `@zag-js/testing/vitest` to drive jsdom input with `@testing-library/user-event`.
- Add `seeTriggerIsFocusVisible` and `dontSeeTriggerIsFocusVisible` to `MenuModel`, and `focusVisible` to element
  snapshots.
