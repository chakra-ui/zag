---
"@zag-js/carousel": patch
---

- **Breaking:** Keep the previous and next triggers focusable at the ends. They get `aria-disabled` and `data-disabled`
  instead of `disabled`, so style them with `[data-disabled]`.
- Fix slides added after mount staying hidden from screen readers.
- Fix the page resetting to the first when the carousel is hidden, like in a closed dialog.
- Fix the page and indicators not following when <kbd>Tab</kbd> reaches a slide out of view.
- Fix page changes animating when the user prefers reduced motion.
- Fix slides resting between two pages when the carousel resizes during a page change.
