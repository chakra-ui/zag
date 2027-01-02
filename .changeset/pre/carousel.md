---
"@zag-js/carousel": patch
---

- **Breaking:** Keep the previous and next triggers focusable at the ends. They get `aria-disabled` and `data-disabled`
  instead of `disabled`, so update your styles:

  ```diff
  - [data-carousel-next-trigger]:disabled
  + [data-carousel-next-trigger][data-disabled]
  ```

- Fix the page not following a quick flick, or <kbd>Tab</kbd> reaching a slide out of view.

- Fix the page resetting to the first when the carousel is hidden, like in a closed dialog.

- Fix the slides not scrolling back when a controlled `page` refuses a scroll or drag.

- Fix slides resting between two pages when the carousel resizes during a page change.

- Fix arrow keys moving in the opposite direction in RTL.

- Fix arrow keys, Home and End changing the page while typing in a text field inside a slide.

- Fix slides added after mount staying hidden from screen readers.

- Fix page changes animating when the user prefers reduced motion.
