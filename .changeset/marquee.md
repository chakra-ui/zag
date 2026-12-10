---
"@zag-js/marquee": minor
---

- Add `data-paused` to the content, so `[data-marquee-content][data-paused]` can pause the animation.

- Recompute the duration and copy count when the root or content resizes.

- Make cloned content `inert` so its links and buttons can't receive focus.

- Fix `speed` with `autoFill`, which ran slower by the number of copies.

- Fix `pauseOnInteraction` not pausing on focus in Vue and Solid.
