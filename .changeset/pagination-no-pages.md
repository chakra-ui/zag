---
"@zag-js/pagination": patch
---

- Fix `nextPage` being `2`, and `goToLastPage` and `goToPrevPage` setting the page to `0`, when `count` is `0`.
