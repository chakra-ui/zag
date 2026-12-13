---
"@zag-js/carousel": minor
---

- Add seamless looping: render copies of the slides at both ends with `api.getClones({ type })` and
  `api.getItemCloneProps({ index })`, and the track wraps from the last page to the first without scrolling back.
