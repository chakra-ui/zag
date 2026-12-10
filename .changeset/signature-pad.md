---
"@zag-js/signature-pad": major
---

- Draw every coalesced point, for smoother strokes.

- Fix `getDataUrl` never settling when the image fails to load; it now rejects.

- Follow only the pointer that started a drag.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(signaturePad.machine, { id, field: fieldApi })
  ```

- Fix `onDrawEnd` receiving the previous `paths` when `paths` is controlled in Vue, both after a stroke and after
  clearing.

- Fix the clear trigger erasing the signature when `readOnly` is set.

- Add `data-readonly` to the root, control and clear trigger, and `readOnly` to the root state.

- **Breaking:** Remove the `easing`, `start`, `end` and `last` drawing options. Strokes always have round ends. The
  stroke outline is now built in, so `perfect-freehand` is no longer a dependency.

- Fix pen pressure being ignored: a pen's pressure now changes the stroke width, scaled by `thinning`.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
