---
"@zag-js/tooltip": major
---

- **Breaking:** Remove `closeOnPointerDown`. `closeOnClick` now closes the tooltip on a pointer press and on keyboard
  activation.

- **Breaking:** Remove `closeOnEscape` and `closeOnScroll`. Esc always closes the tooltip, and scrolling closes only a
  tooltip the pointer opened.

- **Breaking:** Remove the `aria-label` prop. Set `aria-label` on the content element instead.

- **Breaking:** Default `interactive` to `true`, so the tooltip stays open while the pointer moves onto its content.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
