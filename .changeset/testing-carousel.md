---
"@zag-js/testing": patch
---

- Add `focusViewport()`, `hoverViewport()`, `wheelViewport()`, `focusNextTrigger()`, `focusPreviousTrigger()`,
  `waitForScrollSettle()`, `seeNextTriggerIsFocused()` and `seePreviousTriggerIsFocused()` to `CarouselModel`.
- Make `CarouselModel`'s `dragViewport()` rest before it releases, so it never counts as a flick, and add
  `flickViewport()` for a fast release.
- Add `pressViewport()` and `movePointerBy()` to `CarouselModel`, to check a drag before `releasePointer()`.
- Add `grabScrollPosition()`, `seeScrollPosition()`, `seeItemIsAtStart()`, `seeViewportIsTabStop()`,
  `seeSlidesAreAnnounced()` and their `dontSee` checks to `CarouselModel`.
