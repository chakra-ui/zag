---
"@zag-js/carousel": patch
---

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Add `reason` to `onPageChange` details: `trigger-click`, `indicator-click`, `keyboard`, `drag`, `scroll`, `autoplay`
  or `script`.

- Remove `itemSpacing`. Set `padding` and `scroll-padding` on the item group in CSS instead.

- Fix autoplay starting the page's delay over when it resumes on the same page.

- Pause autoplay while a mouse or pen is over the carousel. Turn it off with `autoPlay: { pauseOnHover: false }`.

- Make `autoPlay.delay` optional.
