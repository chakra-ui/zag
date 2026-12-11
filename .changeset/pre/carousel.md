---
"@zag-js/carousel": patch
---

- **Breaking:** Replace `onAutoplayStatusChange` with `onPlayingChange({ playing, reason })`. Autoplay page turns come
  through `onPageChange` with `reason: "autoplay"`.

- **Breaking:** Stop starting and stopping autoplay when `autoPlay` changes after mount. Use `playing` instead.

- **Breaking:** Remove `itemSpacing`. Set `padding` and `scroll-padding` on the item group in CSS instead.

- Add `playing` and `defaultPlaying` to control autoplay.

- Add `reason` to `onPageChange` details: `trigger-click`, `indicator-click`, `keyboard`, `drag`, `scroll`, `autoplay`
  or `script`.

- Make `autoPlay.delay` optional.

- Pause autoplay while a mouse or pen is over the carousel. Turn it off with `autoPlay: { pauseOnHover: false }`.

- Pause autoplay while the tab is hidden and resume it when shown.

- Stop autoplay when keyboard focus moves into the slides.

- Keep autoplay from starting on its own when the user prefers reduced motion.

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Fix autoplay restarting the page's delay when it resumes on the same page.
