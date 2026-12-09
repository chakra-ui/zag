---
"@zag-js/carousel": patch
---

- **Carousel**: Resuming autoplay on the page it paused on now finishes that page's delay instead of starting it over.
  Before, `api.play()` after `api.pause()`, or turning the `autoplay` prop off and on, always waited a full delay, so
  pausing and resuming often, as on hover, could hold a page indefinitely. A page that changes while autoplay is paused
  still gets a full delay.
