---
"@zag-js/qr-code": minor
---

- Add `shape` to draw the pattern and the corner markers as `square`, `rounded` or `circle`.

- Add `finderMode` and the `finder` and `finderDot` parts. Set `finderMode: "separate"` to style the corner markers on
  their own.

- Add `excavate` to clear the modules under the overlay.

- Draw the code with about a third the path size, and rebuild it only when the value, encoding or shape changes.

- Encode with the built-in `@zag-js/utils/qr-code` instead of `uqr`.

- Fix `getDataUrl` never settling when the image fails to load; it now rejects.
