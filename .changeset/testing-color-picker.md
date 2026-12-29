---
"@zag-js/testing": patch
---

- Add `clickLabel()`, `clickFormatTrigger()`, `clickEyeDropperTrigger()` and `clickArea()` to `ColorPickerModel`.
- Add `pressAreaAt()`, `moveAreaPointerTo()`, `pressChannelSliderAt()` and `moveChannelSliderPointerTo()` to
  `ColorPickerModel`, to check a drag before `releasePointer()`.
- Add `seeAreaThumbAt()`, `seeAreaThumbIsInvalid()`, `seeChannelInputIsFocused()` and `seeChannelSliderThumbIsInvalid()`
  to `ColorPickerModel`, and support vertical sliders.
