---
"@zag-js/carousel": patch
---

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Add `reason` to `onPageChange` details: `trigger-click`, `indicator-click`, `keyboard`, `drag`, `scroll`, `autoplay`
  or `script`.
