---
"@zag-js/testing": patch
---

- `installDomShims` adds an in-memory `navigator.clipboard` when the environment has none, so `ClipboardModel` can see a
  copy succeed in jsdom.
- `installDomShims` runs `requestAnimationFrame` on the next task in jsdom. jsdom paces frames at 16ms, so a pointer
  leave sent right after a tooltip or hover card opened arrived before the machine was listening for it.
- `installDomShims` adds `document.elementFromPoint` returning `null` when the environment has none. A toast group
  hit-tests the pointer, which threw in jsdom.
- `selectOption` with keyboard input in `SelectModel` and `MenuModel` presses ArrowUp to reach an item above the
  highlighted one, and fails when the item can't be highlighted instead of pressing Enter on another item.
- Models skip pseudo-element styles in jsdom, which doesn't support them and logged an error each time.
- The DOM driver, used in jsdom and happy-dom:
  - Lets the page respond after each character `type()` enters, so a pin input's focus move or a tags input's delimiter
    lands before the next key.
  - Sends a cancelable `beforeinput` before changing an input's value, so input validation can refuse a character.
  - Yields between a click's press and release, so a number input's increment doesn't stay pressed.
  - Doesn't move the pointer again when clicking an element it's already over, which closed hovered tooltips.
  - Focuses a label's control when the label is clicked, as browsers do.
  - Focuses with a Tab press first, so focus-only popups like tooltips and hover cards open on focus.
- `installDomShims` makes `select()` focus the input in jsdom and happy-dom, as browsers do, so an editable or a tags
  input's edit field gets focus when it opens.
- The DOM driver moves the checked native radio with the arrow keys, as browsers do, and a `force` click on a disabled
  element fires the pointer events without a click instead of throwing.
