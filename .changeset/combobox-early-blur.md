---
"@zag-js/combobox": patch
"@zag-js/dismissable": patch
"@zag-js/interact-outside": patch
---

- Fix combobox staying open and keeping typed text when focus leaves the input before the next frame after opening (fixes #3832).
- Add `deferInteractOutside` to `trackDismissableElement`, and attach `pointerdown` immediately in `trackInteractOutside` when `defer` is `false`.
