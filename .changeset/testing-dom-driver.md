---
"@zag-js/testing": patch
---

The DOM driver, used in jsdom and happy-dom, acts more like a browser:

- `type()` lets the page respond after each character, so a pin input's focus move or a tags input's delimiter lands
  before the next key.
- A cancelable `beforeinput` goes out before an input's value changes, so input validation can refuse a character.
- A click yields between press and release, so a number input's increment doesn't stay pressed.
- Clicking an element the pointer is already over doesn't hover it again, which closed open tooltips.
- Clicking a label focuses its control.
- Focusing presses Tab first, so focus-only popups like tooltips and hover cards open on focus.
- Arrow keys move the checked native radio.
- A `force` click on a disabled element fires the pointer events without a click instead of throwing.
- `installDomShims` makes `select()` focus the input, so an editable or a tags input's edit field gets focus when it
  opens.
