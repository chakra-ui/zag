---
"@zag-js/codemod": patch
---

- Add a rewrite for toggle's `onPressedChange`, which now receives `{ pressed }` instead of a boolean.
- Remove tooltip's `closeOnPointerDown` and report the new `interactive` default.
- Report tooltip's removed `aria-label` prop.
- Remove tooltip's `closeOnEscape` and `closeOnScroll`, with a note on the new behavior.
