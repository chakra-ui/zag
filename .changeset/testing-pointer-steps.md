---
"@zag-js/testing": patch
---

- **Breaking:** Rename `SliderModel` methods and take their values as one object:

  | Before                      | After                                        |
  | --------------------------- | -------------------------------------------- |
  | `clickControlAtPercent(30)` | `clickControl({ percent: 30 })`              |
  | `dragThumbToPercent(0, 80)` | `dragThumb({ index: 0, percent: 80 })`       |
  | `grabPointAtPercent(50)`    | `grabPoint({ percent: 50 })`                 |
  | `seeThumbValue(0, 60)`      | `seeThumbValue({ index: 0, value: 60 })`     |
  | `dontSeeThumbValue(0, 60)`  | `dontSeeThumbValue({ index: 0, value: 60 })` |

- **Breaking:** Rename `ScrollAreaModel`'s `clickScrollbarAtPercent(80)` to `clickScrollbar({ percent: 80 })`.
- **Breaking:** Add `movePointerTo()` and `pressPointer()` to `Driver`. Custom drivers need to implement both.
- Add `pressPointerAt()` and `movePointerTo()` to `SliderModel`, to check a drag before the pointer lifts. Both take an
  `offset` in px.
- Add `clickLabel()`, `rightClickControl()`, `seeThumbRange()`, and `see` and `dontSee` checks for `ThumbFocusRing`,
  `ThumbIsDragging`, `ThumbIsInvalid` and `ThumbIsTabbable` to `SliderModel`.
- Add `steps` to `SliderModel`'s `dragThumb()`, to drag in several pointer moves.
- Add `releasePointer()` to every model.
