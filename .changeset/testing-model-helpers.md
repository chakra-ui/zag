---
"@zag-js/testing": patch
---

- Add `unhoverTrigger` to `HoverCardModel` and `TooltipModel`, `clickLabel` to `NumberInputModel`, `PinInputModel` and
  `TagsInputModel`, and `fillInput` and `typeInInput` to `EditableModel`.
- Add `unhover` to `Driver`. Custom drivers need to implement it.
- Accept key combos like `"Shift+ArrowUp"` and `"ControlOrMeta+a"` in `pressKey` in jsdom and happy-dom.
- Add `userEventInput` to `@zag-js/testing/vitest` to drive jsdom input with `@testing-library/user-event`.
- Add `seeXFocusRing` and `dontSeeXFocusRing` assertions for the menu and cascade-select trigger, listbox list,
  scroll-picker viewport and color-picker channel slider thumb, and `focusVisible` to element snapshots.
- Add `clickItem` and `clickLabel` to `ScrollPickerModel`.
- Fix the Playwright driver releasing modifier keys a test holds during a click.
