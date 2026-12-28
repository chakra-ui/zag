---
"@zag-js/color-picker": patch
---

- Fix channel sliders throwing or not moving on arrow keys, `Home` and `End` for channels the format doesn't store, like
  the hue in `rgba`.

- Fix the hue slider sticking on dark colors and grays when the value is stored as RGB or hex.

- Fix `getChannelValueText` and `setChannelValue` throwing for channels the format doesn't store.

- Fix `PageUp` and `PageDown` on channel sliders to step by the channel's page size.

- Fix typing a color changing the value's format, like a hex color turning an `hsla` value into RGB.
