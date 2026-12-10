---
"@zag-js/color-picker": major
---

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function given the `reason` and `target`. Return `false` to keep it open.

- **Breaking:** Remove `openAutoFocus`. Use `initialFocusEl: false` instead.

- Add `gamut` (`"srgb"`, `"p3"` or `false`, the default) to keep the value inside sRGB or Display P3, including the eye
  dropper's color.

- Add `api.fitToGamut(gamut)`, and `data-out-of-gamut` on the root, area thumb and swatches while their color is outside
  sRGB.

- Add `translations` for the accessible labels.

- Add the color's name to the area and slider thumbs' `aria-valuetext`, like "Hue 210°, vibrant cyan blue". Change it
  with `translations.colorName`.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

- Add `persistentElements`: elements that don't count as outside, so pressing them keeps the picker open.

- Add `finalFocusEl` to choose where focus goes on close, and allow `false` for `initialFocusEl`.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onValueChange`, `onValueChangeEnd` and `onFormatChange` details.

- Add `--color` to the channel slider thumb, matching the area thumb and swatches.

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Add `label` to `getSwatchTriggerProps` for the swatch's accessible name.

- Add a `hiddenInput` part to the hidden input.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Disable the eye dropper trigger, with `data-unsupported`, where the browser has no EyeDropper API.

- Keep the hue of a gray, black or white through every change, and the area's saturation at black.

- Read the area as Display P3 for `oklch` and `oklab`, so it reaches colors outside sRGB.

- Keep a channel slider's thumb under the pointer while dragging, then settle on the value.

- Follow only the pointer that started a drag, and end drags when the window loses focus, a context menu opens, or the
  picker becomes disabled or read-only.

- Fix the trigger's accessible name ignoring its own label, and referencing a missing label when none is rendered.

- Fix the popup having no accessible name. It is now named by the label when rendered.

- Fix the saturation input throwing for OKLab and OKLCH.

- Fix values losing precision and showing float noise.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Fix the area turning black after a slider with its own `format` changes the color.

- Fix a slider press after typing in a channel input being undone by the input's stale text.
