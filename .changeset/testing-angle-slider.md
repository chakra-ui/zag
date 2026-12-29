---
"@zag-js/testing": patch
---

- **Breaking:** Rename `AngleSliderModel`'s `clickControlAtAngle(90)` to `clickControl({ degrees: 90 })`, and
  `dragThumbTo(90, { grab })` to `dragThumb({ degrees: 90, grab })`.
- **Breaking:** Rename `AngleSliderModel`'s `seeValueNear(90, { within: 5 })` to
  `seeValueCloseTo({ degrees: 90, within: 5 })`, and `NumberInputModel`'s `seeInputValueNear(60)` to
  `seeInputValueCloseTo({ value: 60 })`.
- Add `clickLabel()`, `seeThumbRange()`, `seeThumbValueText()`, and `see` and `dontSee` checks for `ThumbIsDisabled`,
  `ThumbIsReadOnly`, `ThumbIsInvalid` and `IsInvalid` to `AngleSliderModel`.
- Add `pressPointerAt()` and `movePointerTo()` to `AngleSliderModel`, to check a drag before the pointer lifts.
