---
"@zag-js/number-flow": major
---

- **Breaking:** Remove `defaultValue`, `onValueChange` and `api.setValue`. Pass `value` from your own state.

- **Breaking:** Replace `trend` and `continuous` with `spinMode`: `"auto"` (default) rolls every digit the way the value
  moved, `"shorter"` takes each digit's shortest path, `"increasing"` and `"decreasing"` always roll one way, and
  `"continuous"` spins through every value in between.

- **Breaking:** Replace `live` with `aria-live`: `"off"` (default), `"polite"` or `"assertive"`.

- **Breaking:** Move `stagger` to `spinTiming.stagger`.

- **Breaking:** Rename `onAnimationStart` and `onAnimationComplete` to `onSpinStart` and `onSpinEnd`, `AnimationDetails`
  to `SpinDetails`, and `api.animating` to `api.spinning`. The root's `data-state` is `"spinning"` instead of
  `"rolling"`.

- **Breaking:** Remove `respectMotionPreference`. The roll always snaps when the user prefers reduced motion.

- **Breaking:** Remove `api.digitGlyphs`. Each cell in `api.digitCells` already carries its glyph.
