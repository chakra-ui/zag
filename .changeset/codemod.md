---
"@zag-js/codemod": patch
---

- Add a note when a stylesheet targets `[data-radio-group-indicator]`, pointing to `@zag-js/segmented-control`.

- Add a rewrite for toggle's `onPressedChange`, which now receives `{ pressed }` instead of a boolean.

- Remove tooltip's `closeOnPointerDown` and report the new `interactive` default.

- Report tooltip's removed `aria-label` prop.

- Remove tooltip's `closeOnEscape` and `closeOnScroll`, with a note on the new behavior.

- Rewrite marquee's `paused` and `defaultPaused` to `playing` and `defaultPlaying` with the value flipped, rename
  `api.resume()`, `api.togglePause()` and `PauseStatusDetails`, and report `onPauseChange`.
