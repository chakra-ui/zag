---
"@zag-js/number-flow": major
---

- Remove `defaultValue`, `onValueChange` and `api.setValue`. Number flow only displays a number, so pass `value` from
  your own state.
- Replace `trend` and `continuous` with `spinMode`: `"auto"` (default) rolls every digit the way the value moved,
  `"shorter"` takes each digit's shortest path, `"increasing"` and `"decreasing"` always roll one way, and
  `"continuous"` spins through every value in between.
- Replace `live` with `aria-live`: `"off"` (default), `"polite"` or `"assertive"`.
- Move `stagger` into `spinTiming`, as `spinTiming.stagger`.
- Remove `respectMotionPreference`. The roll always snaps when the user prefers reduced motion.
- Rename `onAnimationStart` and `onAnimationComplete` to `onSpinStart` and `onSpinEnd`, and `AnimationDetails` to
  `SpinDetails`.
- Rename `api.animating` to `api.spinning`. The root's `data-state` is now `"spinning"` instead of `"rolling"`.
- Remove `api.digitGlyphs`. Each cell in `api.digitCells` already carries its glyph.
