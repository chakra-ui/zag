---
"@zag-js/testing": patch
---

- Add `focusViewport()`, `hoverViewport()`, `wheelViewport()`, `focusNextTrigger()`, `focusPreviousTrigger()`,
  `waitForScrollSettle()`, `seeNextTriggerIsFocused()` and `seePreviousTriggerIsFocused()` to `CarouselModel`.
- Add `release: false` to `CarouselModel`'s `dragViewport()`, to check a drag mid-gesture before `releasePointer()`.
