---
"@zag-js/marquee": major
---

- **Breaking:** Rename `paused`, `defaultPaused` and `onPauseChange` to `playing`, `defaultPlaying` and
  `onPlayingChange`, with the value flipped. Rename `api.resume()` and `api.togglePause()` to `api.play()` and
  `api.togglePlaying()`, and `PauseStatusDetails` to `PlayingChangeDetails`.

- Keep a hover or focus hold from `pauseOnInteraction` separate from `playing`, so leaving no longer undoes a pause and
  the callback no longer fires on hover.

- Fix the pointer leaving restarting the marquee while focus is still inside it.

- Add `data-playing` to the root, and `api.playing`. `api.paused` and `data-paused` stay true whenever the motion is
  stopped.

- Add `data-paused` to the content, so `[data-marquee-content][data-paused]` can pause the animation.

- Recompute the duration and copy count when the root or content resizes.

- Make cloned content `inert` so its links and buttons can't receive focus.

- Fix `speed` with `autoFill`, which ran slower by the number of copies.

- Fix `pauseOnInteraction` not pausing on focus in Vue and Solid.
