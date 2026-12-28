---
"@zag-js/carousel": patch
---

- Fix slides added after mount staying hidden from screen readers.
- Fix the page resetting to the first when the carousel is hidden, like in a closed dialog.
- Fix the page and indicators not following when <kbd>Tab</kbd> reaches a slide out of view.
- Fix `scrollToIndex` losing the current page when the slide isn't the first of its page.
- Fix page changes animating when the user prefers reduced motion.
- Fix slides resting between two pages when the carousel resizes during a page change.
