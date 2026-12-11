---
"@zag-js/image-cropper": major
---

- **Breaking:** Measure `getCropData()` in the flipped, then rotated image, so its box stays exact under rotation and
  can be passed to `cropImage`. Rename its `rotate` to `rotation`.

- **Breaking:** Rename `initialCrop` to `defaultCrop`.

- **Breaking:** Rename the `HandlePosition` type to `HandlePlacement`.

- Restore the crop or pan on Escape, and undo a cancelled drag instead of committing it.

- Use two-way resize cursors on handles, like `ew-resize`.

- Follow only the pointer that started a drag.

- Fix `getCroppedImage` exporting a rectangle when `cropShape` is `"circle"`.

- Fix arrow keys moving the selection the wrong way in RTL, and a canceled pointer leaving the cropper mid-drag.

- Fix `rotateBy` and `setRotation` clamping the angle to 0–360 instead of wrapping it, so `rotateBy(-90)` from 0
  gives 270.

- Fix the crop sitting on empty space or drifting after a rotation or zoom out. A free crop stays on the same part of
  the image, and a fixed crop zooms the image to stay covered.

- Fix the pan position not being clamped after a rotation, a zoom out of a rotated image, or a viewport resize.

- Fix the crop shrinking each time `aspectRatio` changes.

- Fix pinch zoom centering on the wrong point after the page scrolls.

- Fix a `minWidth` or `minHeight` larger than the image making the crop overflow it.

- Fix a `defaultZoom` or `zoom` outside `minZoom`–`maxZoom` breaking the first zoom.

- Fix an image that fails to load staying busy forever. It gets `data-error`, described by the `previewError`
  translation.

- Fix the cropper keeping the old image's size, crop and transform after its `src` or `srcset` changes.

- Fix a controlled `zoom` ignoring the owner. A zoom the owner refuses in `onZoomChange` leaves the image unchanged.

- Fix zoom steps adding float noise, like `1.5000000000000004`.
