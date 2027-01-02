---
"@zag-js/color-picker": patch
---

- Make a label click focus the trigger when the control has no hex input.

- Fix `onValueChangeEnd` reporting the previous color for swatch clicks and key presses when `value` is controlled.

- Fix the channel inputs and format select showing a change that a controlled `value` or `format` refuses.

- Fix the hue of grays and dark colors being lost or differing between the sliders, channel inputs, `setChannelValue`,
  `getChannelValue` and `getChannelValueText`.

- Fix `onValueChange` not being called when the hue of a gray or black changes in an `rgba` or `oklab` picker. It now
  gives an `hsba` or `oklch` color, which can hold the hue.

- Fix `setChannelValue` throwing for channels the format doesn't store.

- Fix negative channel values, like OKLab's `a` and `b`, being impossible to type.

- Fix the `css` channel input ignoring the typed alpha, and text inputs rejecting colors pasted with spaces around them.

- Fix a swatch outside `gamut` never showing as checked.

- Fix the sliders, area, format trigger and eye dropper changing a disabled picker, and the eye dropper a read-only one.
