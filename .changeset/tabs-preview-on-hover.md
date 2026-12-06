---
"@zag-js/tabs": minor
---

- Add `previewOnHover` to move the indicator to the hovered tab as a preview. It goes back to the selected tab when the
  pointer leaves the list, and the indicator gets `data-hover` while it previews.
- Fix the indicator sliding in from a stale position when it reappears, and staying on the last tab after deselection.
