---
"@zag-js/scroll-area": patch
---

- Fix the wheel over the horizontal scrollbar not scrolling from the start in RTL.

- Let the page scroll when wheeling past the end of the horizontal scrollbar in RTL.

- Fix `getScrollProgress` always returning `0` for `x` in RTL.
