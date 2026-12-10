---
"@zag-js/segmented-control": minor
---

- Add `@zag-js/segmented-control`: pick one option from a small set, with an indicator that slides to the selected item.
  It moves the indicator logic out of `@zag-js/radio-group` and is horizontal by default.

- Render items as buttons with the `radio` role, and the value in one `api.getHiddenInputProps()` input (the
  `hiddenInput` part). With `required`, an empty submit focuses the first enabled item.

- Add `Home` and `End`, and `loopFocus` (on by default) to stop arrow keys at the ends. With `readOnly`, arrow keys move
  focus without changing the value.

- Add `previewOnHover` to move the indicator to the hovered item until the pointer leaves the control. The indicator
  gets `data-hover` while it previews.

- Snap the indicator instead of sliding on first placement, after nothing was selected, on resize, when items change,
  and when the orientation or direction changes.
