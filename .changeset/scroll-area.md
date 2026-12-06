---
"@zag-js/scroll-area": major
---

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- **Breaking:** Rename `--thumb-width`, `--thumb-height`, `--corner-width` and `--corner-height` to
  `--scroll-area-thumb-width`, `--scroll-area-thumb-height`, `--scroll-area-corner-width` and
  `--scroll-area-corner-height`.

- Add `orientation`: `"vertical"`, `"horizontal"` or `"both"`. A vertical area no longer sets `min-width: fit-content`
  on its content, so long text can truncate.

- Add `edgeThreshold` to set how far from an edge the viewport still counts as at that edge, for every edge or per edge.

- Fix `scrollToEdge` ignoring `duration` and `easing`.
