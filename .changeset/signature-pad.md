---
"@zag-js/signature-pad": major
---

- **Breaking:** Remove the `easing`, `start`, `end` and `last` drawing options. Strokes always have round ends, and
  `perfect-freehand` is no longer a dependency.

- Add `invalid`, which sets `data-invalid` on the parts and `aria-invalid` on the control.

- Add `data-readonly` to the root, control and clear trigger, and `readOnly` to the root state.

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Add a `hiddenInput` part to the hidden input.

- Draw every coalesced point, for smoother strokes.

- Follow only the pointer that started a drag.

- Fix pen pressure being ignored. It now changes the stroke width, scaled by `thinning`.

- Fix `getDataUrl` never settling when the image fails to load; it now rejects.

- Fix `onDrawEnd` receiving the previous `paths` when `paths` is controlled in Vue.

- Fix the clear trigger erasing the signature when `readOnly` is set.
