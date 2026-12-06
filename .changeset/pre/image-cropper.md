---
"@zag-js/image-cropper": major
---

- **Breaking:** Measure `getCropData()` in the flipped, then rotated image, so `x`, `y`, `width` and `height` stay exact
  under rotation and can be passed to `cropImage`. Rename its `rotate` to `rotation`.

  ```diff
  - const { rotate } = api.getCropData()
  + const { rotation } = api.getCropData()
  ```

- **Breaking:** Rename the `HandlePosition` type to `HandlePlacement`.

- **Breaking:** Rename `initialCrop` to `defaultCrop`.

  ```diff
  - initialCrop: { x: 40, y: 40, width: 240, height: 240 },
  + defaultCrop: { x: 40, y: 40, width: 240, height: 240 },
  ```

- Restore the crop or pan on Escape, and undo a cancelled drag instead of committing it.

- Use two-way resize cursors on handles, like `ew-resize`.

- Fix `getCroppedImage` exporting a rectangle when `cropShape` is `"circle"`.

- Fix arrow keys moving the selection the wrong way in RTL, and a canceled pointer leaving the cropper mid-drag.

- Follow only the pointer that started a drag.

- Fix `rotateBy` and `setRotation` clamping the angle to 0–360 instead of wrapping it, so `rotateBy(-90)` from 0 now
  turns to 270 and rotating past a full turn goes back to 0.

- Fix the crop sitting on empty space after a rotation or zoom out. A free crop now stays on the image, and a quarter
  turn turns the crop with the image.
- Fix a free crop drifting to other pixels when a turn moves it out of view. The image now pans with the crop, so four
  quarter turns select the same part of the photo.
- Fix a fixed crop showing empty space after a rotation. The image now turns about the crop and zooms in as needed to
  cover it.
- Fix the pan position not being clamped after a rotation, a zoom out of a rotated image, or a viewport resize.
- Fix the crop shrinking each time `aspectRatio` changes. It now keeps its share of the image.
- Fix pinch zoom centering on the wrong point after the page scrolls.
- Fix a `minWidth` or `minHeight` larger than the image making the crop overflow it.
- Fix a `defaultZoom` or `zoom` outside `minZoom`–`maxZoom` breaking the first zoom.
- Fix an image that fails to load staying busy forever. The image gets `data-error`, and the `previewError` translation
  describes it.
- Fix the cropper keeping the old image's size, crop and transform after the image's `src` or `srcset` changes. A
  `srcset` loading a sharper file for the same image keeps the crop.
