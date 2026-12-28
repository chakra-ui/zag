---
"@zag-js/color-picker": patch
---

- Fix the hue slider sticking on dark colors when the parent stores the value as hex.

- Fix the hue slider, channel inputs, `getChannelValue` and `getChannelValueText` disagreeing on the hue of grays and
  dark colors.

- Fix `setChannelValue` and channel inputs losing the hue of a gray, and throwing for channels the format doesn't store.

- Fix sliders with an `hsla` or `hsba` `format` losing the hue of grays and dark colors.

- Fix `onValueChange` not being called when the hue of a gray or black changes in an `rgba` or `oklab` picker. Editing a
  hue there now gives an `hsba` or `oklch` color, which can hold it.
