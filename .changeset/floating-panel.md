---
"@zag-js/floating-panel": major
---

- Resize the panel with the arrow keys from its `se` resize trigger; Shift resizes ten times as far.

- Announce moves and resizes, with the `resizeTrigger`, `moved` and `resized` translations, and hide the other resize
  triggers from screen readers.

- Call `onPositionChangeEnd` and `onSizeChangeEnd` after keyboard moves and resizes, but not when one is blocked.

- Snap `gridSize` to grid lines in pointer resizes too.

- Undo a cancelled drag, and use two-way resize cursors on handles.

- Fix arrow keys moving the panel the wrong way in RTL, and a click on the title bar nudging the panel.

- Follow only the pointer that started a drag.

- **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.
- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Add Home and End to the resize grip, to resize the panel to `minSize` or `maxSize`.

- **Breaking:** Remove `getAnchorPosition`. Pass the function to `defaultPosition` instead. It runs on each open, also
  gets the panel's `size`, and can return `undefined` to center the panel. `AnchorPositionDetails` is now
  `OpenPositionDetails`.

  ```diff
  - getAnchorPosition: ({ triggerRect, boundaryRect }) => ({ x, y }),
  + defaultPosition: ({ triggerRect, boundaryRect, size }) => ({ x, y }),
  ```

- Add `reason` to `onPositionChange`, `onPositionChangeEnd`, `onSizeChange` and `onSizeChangeEnd`: `drag`, `keyboard`,
  `stage`, `escape-key`, `boundary` or `script`.

- Fix a panel with `lockAspectRatio` losing its ratio when its boundary shrinks or it's restored from minimized or
  maximized.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
