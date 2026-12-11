---
"@zag-js/floating-panel": major
---

- **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.

- **Breaking:** Remove `getAnchorPosition`. Pass the function to `defaultPosition` instead; it runs on each open, gets
  the panel's `size`, and can return `undefined` to center the panel. `AnchorPositionDetails` is now
  `OpenPositionDetails`.

  ```diff
  - getAnchorPosition: ({ triggerRect, boundaryRect }) => ({ x, y }),
  + defaultPosition: ({ triggerRect, boundaryRect, size }) => ({ x, y }),
  ```

- Add arrow-key resizing to the `se` resize trigger (Shift for ten times as far), and Home and End to resize to
  `minSize` or `maxSize`.

- Add `reason` to `onPositionChange`, `onPositionChangeEnd`, `onSizeChange` and `onSizeChangeEnd`: `drag`, `keyboard`,
  `stage`, `escape-key`, `boundary` or `script`.

- Add the `resizeTrigger`, `moved` and `resized` translations to announce moves and resizes, and hide the other resize
  triggers from screen readers.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Call `onPositionChangeEnd` and `onSizeChangeEnd` after keyboard moves and resizes, but not when one is blocked.

- Snap `gridSize` to grid lines in pointer resizes too.

- Undo a cancelled drag, follow only the pointer that started it, and use two-way resize cursors on handles.

- Fix arrow keys moving the panel the wrong way in RTL, and a click on the title bar nudging the panel.

- Fix a panel with `lockAspectRatio` losing its ratio when its boundary shrinks or it's restored.
