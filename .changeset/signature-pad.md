---
"@zag-js/signature-pad": minor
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
