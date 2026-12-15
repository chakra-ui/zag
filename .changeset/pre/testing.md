---
"@zag-js/testing": patch
---

- Add `SegmentedControlModel`.

- Add model helpers for hover, label and item clicks, editable typing, and focus rings (`seeXFocusRing` /
  `dontSeeXFocusRing`).

- Add `unhover` to `Driver`. Custom drivers need to implement it.

- Add `userEventInput` to `@zag-js/testing/vitest`, and accept key combos like `"Shift+ArrowUp"` in `pressKey`.

- Make the jsdom and happy-dom driver behave more like a browser when typing, clicking, focusing and timing frames.

- Fix the Playwright driver releasing modifier keys a test holds during a click.

- Make `SliderModel.seeThumbIsReadOnly` also check `data-readonly`.
