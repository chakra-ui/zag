---
"@zag-js/color-picker": patch
---

- Fix channel sliders throwing or not moving on arrow keys, `Home` and `End` for channels the format doesn't store, like
  the hue in `rgba`.

- Fix the hue slider sticking on dark colors and grays when the value is stored as RGB or hex.

- Fix `getChannelValueText` and `setChannelValue` throwing for channels the format doesn't store.

- Fix `PageUp` and `PageDown` on channel sliders to step by the channel's page size.

- Keep the value in the picker's `format`. Typing a hex color no longer turns an `hsla` value into RGB, and dragging in
  an `rgba` picker now gives `onValueChange` an RGB color instead of HSB. Use `value.toFormat("hsba")` to read its hue
  or saturation.
