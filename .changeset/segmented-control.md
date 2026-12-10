---
"@zag-js/segmented-control": minor
---

- Add `@zag-js/segmented-control`: pick one option from a small set, with an indicator that slides to the selected item.
  It moves the indicator logic out of `@zag-js/radio-group` and is horizontal by default.
- Render items as buttons with the `radio` role, and the value in one `api.getHiddenInputProps()` input. With
  `required`, an empty submit focuses the first enabled item.
- Add `Home` and `End`, and `loopFocus` (on by default) to stop arrow keys at the ends. With `readOnly`, arrow keys move
  focus without changing the value.
- Add `previewOnHover` to move the indicator to the hovered item as a preview. It goes back to the selected item when
  the pointer leaves the control, and the indicator gets `data-hover` while it previews another item.
- Snap the indicator instead of sliding on first placement, after nothing was selected, on resize, when items are added
  or removed, and when the orientation or direction changes.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
