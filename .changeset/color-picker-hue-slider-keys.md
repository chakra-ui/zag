---
"@zag-js/color-picker": patch
---

- Fix the hue slider throwing on arrow keys, `Home` and `End` with an `rgba` value. Keep hue steps that round to the
  same RGB color.
- Fix `getChannelValueText` throwing after typing a hex color. Keep typed colors in the picker's format.
- Fix `PageUp` and `PageDown` on channel sliders to step by the channel's page size.
