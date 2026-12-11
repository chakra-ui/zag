---
"@zag-js/pagination": minor
---

- Add `reason` to `onPageChange` details: `item-click`, a navigation trigger, `script`, or `page-size-change`.

- Add the `disabled` prop to ignore presses on pages and triggers.

- Hide the ellipsis from screen readers.

- Fix keyboard focus being lost when a trigger reaches the first or last page.

- Fix `setPage` ignoring out-of-range pages instead of clamping them.

- Fix the page staying out of range when `count` shrinks or the initial page is too large.

- Fix `count: 0` reporting zero pages, which broke the next and last triggers.

- Fix modifier and middle clicks on links changing the current page.
