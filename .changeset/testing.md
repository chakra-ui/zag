---
"@zag-js/testing": patch
---

- Add `ListboxModel.seeListOrientation()`.

- Add `seeInputAutocomplete()`, `seeInputSelection()`, and `seeVisibilityTriggerPressed()` to `PasswordInputModel`.

- Add `release: false` to drags and `releasePointer()`, to check a gesture mid-drag.

- Add scheduler model helpers for drops, slot selection, recurring series, views, the drag preview and announcements.

- Fix model actions and reads failing when the component renders after page load.

- Add `ListboxModel.seeItemIsDisabled()`, and `force` to `SelectModel.clickItem()`.

- Check the thumb as well as the scrollbar in `ScrollAreaModel.seeIsScrolling()`.
