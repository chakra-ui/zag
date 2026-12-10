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

- **Breaking:** Replace `onAutoplayStatusChange` with `onPlayingChange({ playing, reason })`. Page turns come through
  `onPageChange` with `reason: "autoplay"`.

- **Breaking:** Stop starting and stopping autoplay when `autoPlay` changes after mount. Use `playing` instead.

- Add `playing` and `defaultPlaying` to control autoplay.

- Pause autoplay while the tab is hidden and resume it when shown, instead of stopping it.

- Stop autoplay when keyboard focus moves into the slides, as the WAI-ARIA carousel pattern asks.

- Keep autoplay from starting on its own when the user prefers reduced motion.
