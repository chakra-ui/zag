---
"@zag-js/color-picker": major
---

- Add `gamut` to keep the value inside sRGB or Display P3.

  ```ts
  gamut: "srgb" // or "p3"; false allows any color (default)
  ```

- Add `translations` for the accessible labels.

- Disable the eye dropper trigger, with `data-unsupported`, where the browser has no EyeDropper API.

- Keep a channel slider's thumb under the pointer while dragging, then settle on the value.

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Fix the trigger's accessible name ignoring its own label, and the saturation input throwing for OKLab and OKLCH.

- Fix values losing precision and showing float noise.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level. Without it, the owner is the
  popup holding the trigger that opened it.

- Add `persistentElements`: elements that don't count as outside, so pressing them keeps the picker open.

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Fix the popup having no accessible name. It is now named by the label when the label is rendered.

- Fix the trigger referencing a missing label when none is rendered.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onValueChange`, `onValueChangeEnd` and `onFormatChange` details.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- **Breaking:** Remove `openAutoFocus`. Use `initialFocusEl: false` instead.
- Add `finalFocusEl` to choose where focus goes when the picker closes.
- Allow `false` for `initialFocusEl`.
- Add `--color` to the channel slider thumb, matching the area thumb and swatches.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(colorPicker.machine, { id, field: fieldApi })
  ```
