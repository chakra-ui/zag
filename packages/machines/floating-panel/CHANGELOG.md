# @zag-js/floating-panel

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`201e2a7`](https://github.com/chakra-ui/zag/commit/201e2a795e5e992a79a8d81171d717c8f46b61c0) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Keep the panel open when the close button is clicked
  until the controlled `open` prop changes.

  - Reset the position, size and maximized or minimized state when a controlled panel closes from the close button.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix popups rendered into another window not being
  placed, focused or dismissed while the main page is hidden.

  - Run their open and close delays on time in that window.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`3d8759e`](https://github.com/chakra-ui/zag/commit/3d8759e3db2a80ff467c1b493464857936d65ea3) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a late focus frame stealing focus from the field
  the user moved to.
- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Remove `restoreFocus`. Use
  `finalFocusEl: false` instead.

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

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5

## 2.0.0-next.4

### Major Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Zag no longer sets a `z-index` on overlays. Set it in
  CSS, using `--layer-index` for the overlay's place in the stack.

  - Fix a `z-index` set on the positioner in CSS being overridden.

  - Fix overlays dropping behind other layers while they animate out. `--layer-index` stays set after close.

  **Breaking:** Move the `z-index` to the positioner (or the backdrop) and add `--layer-index`.

  ```diff
  - [data-popover-content] {
  + [data-popover-positioner] {
  -   z-index: 1400;
  +   z-index: calc(1400 + var(--layer-index));
    }
  ```

  - Popover, menu, select, combobox, hover card, tooltip, date picker, color picker and cascade select no longer copy
    the content's `z-index` onto the positioner or set `--z-index`.

  - Dialog and drawer no longer set `--z-index`. Use `--layer-index` on the backdrop and positioner.

  - The floating panel no longer sets a `z-index`. Style the positioner as above to bring the focused panel to the
    front.

  - The tour no longer copies the content's `z-index` onto dialog steps. Style the positioner with `--tour-layer`.

  - The toast group no longer sets an inline `z-index`. Set it on `[data-toast-group]` in CSS.

  - Remove the `zIndex` and `zIndexFallback` options from `getDismissableLayerStyle`.

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `reason` to `onOpenChange` details, such as
  `trigger-click`, `escape-key`, `interact-outside`, `item-select` or `script`. Each component exports its
  `OpenChangeReason` type.

  - Add an optional `reason` to `api.setOpen(open, reason)`, defaulting to `script`.

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.
- Updated dependencies [[`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4
  - @zag-js/rect-utils@2.0.0-next.4

## 2.0.0-next.3

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/rect-utils@1.49.1

## 1.49.0

### Patch Changes

- [#3670](https://github.com/chakra-ui/zag/pull/3670)
  [`8236762`](https://github.com/chakra-ui/zag/commit/82367620ddaa3196b3a1e4d56352e8f2e7d38a5c) Thanks
  [@jsabutis](https://github.com/jsabutis)! - Fix the arrow keys moving the panel the wrong way when `dir` is `rtl`. The
  panel is positioned with a physical `left` offset, so `ArrowLeft` now moves it left and `ArrowRight` moves it right in
  both directions.
- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0
  - @zag-js/rect-utils@1.49.0

## 1.48.0

### Patch Changes

- [#3637](https://github.com/chakra-ui/zag/pull/3637)
  [`88fbd49`](https://github.com/chakra-ui/zag/commit/88fbd49b31b97cada8f930c95cc476a8d78a5c56) Thanks
  [@minwookshin](https://github.com/minwookshin)! - - Fix the positioner's inline `z-index` overriding the `z-index`
  from CSS. Set `z-index: var(--z-index)` on the positioner to keep panel stacking.
- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0
  - @zag-js/rect-utils@1.48.0

## 1.47.0

### Patch Changes

- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0
  - @zag-js/rect-utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3
  - @zag-js/rect-utils@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fixed issue where `initialFocusEl` rejected `null`,
  despite it being handled at runtime. On `dialog` and `drawer` it was listed as a prop with a default, which stripped
  `null | undefined` from its public type.
  - Fixed issue where `Portal`'s `container` rejected the `RefObject<T | null>` that React 19's `useRef<T>(null)`
    returns.
- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2
  - @zag-js/rect-utils@2.0.0-next.2

## 2.0.0-next.1

### Minor Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`d2b9972`](https://github.com/chakra-ui/zag/commit/d2b9972052c5f131aacb1a8e5e4fd3f31ce15e07) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Add `get<Part>State()` getters (e.g. `getTriggerState`,
  `getContentState`, `getRootState`), extending the existing `getItemState` convention to every part with derived state.

  ```ts
  const triggerState = dialog.getTriggerState({ value: "confirm" })
  // { value: "confirm", current: true, open: true }
  ```

### Patch Changes

- Updated dependencies [[`8148d4d`](https://github.com/chakra-ui/zag/commit/8148d4dc44c1d3638869c2fdcf4d9e5fba14decd)]:
  - @zag-js/popper@2.0.0-next.1
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/store@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/rect-utils@2.0.0-next.1

## 2.0.0-next.0

### Minor Changes

- [#3061](https://github.com/chakra-ui/zag/pull/3061)
  [`2d8aae2`](https://github.com/chakra-ui/zag/commit/2d8aae2f1588b5fdcfb6d7037b1d5f9994222dd7) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Add shared resize/move engine to `@zag-js/rect-utils`.
  Both floating panel and image cropper now delegate all constrained rect manipulation to this engine.

  **New `@zag-js/rect-utils` exports:**
  - `applyMove`, `applyResize` — pointer-driven move and resize with boundary, size limits, aspect ratio, grid snap, and
    center-origin support
  - `clampPointInRange`, `centerInRect`, `centerOnPoint` — point/rect positioning helpers
  - `getDirectionDelta`, `getArrowKeyDelta`, `getKeyboardResizeDelta` — keyboard interaction helpers
  - `getCenterPoint`, `getMidpoint`, `isVisibleSize`, `scaleRect`, `scaleSize`, `roundRect`, `ZERO_POINT` — general
    rect/point utilities
  - `isLeftHandle`, `isRightHandle`, `isTopHandle`, `isBottomHandle`, `isCornerHandle`, `isHorizontalHandle`,
    `isVerticalHandle` — handle direction helpers
  - `HandlePosition` type

  **Breaking: Removed from `@zag-js/rect-utils`:**
  - `resizeRect`, `AffineTransform`, `compassDirectionMap`, `oppositeDirectionMap`, `ScalingOptions`

  **Breaking: Unified handle naming across floating panel and image cropper:**
  - Floating panel: `ResizeTriggerProps.axis` → `.placement`, `data-axis` → `data-placement`, `ResizeTriggerAxis`
    removed (use `HandlePosition`), `resizeTriggerAxes` → `resizeTriggerPlacements`
  - Image cropper: `HandleProps.position` → `.placement`, `data-position` → `data-placement`, `handles` → `placements`

  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/rect-utils@1.46.0

## 1.45.0

### Patch Changes

- [`264fc2f`](https://github.com/chakra-ui/zag/commit/264fc2f4ae15bd7cf5afcb4e2b0f0c8295501285) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where `strategy: "absolute"` positioned the panel
  outside its boundary. The machine computes viewport coordinates, which `absolute` resolves against the offset parent
  instead. Absolute panels are now placed correctly, and are clipped by a scrolling boundary as expected.

  ```jsx
  const service = useMachine(floatingPanel.machine, {
    strategy: "absolute",
    getBoundaryEl: () => boundaryRef.current,
  })
  ```

- [`4fada6f`](https://github.com/chakra-ui/zag/commit/4fada6fb046d9f3ec66d36e05fe4020b955ae8ab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where the panel did not follow its boundary element
  when an ancestor scrolled, leaving it visually outside the boundary until it was moved.

  ```jsx
  const service = useMachine(floatingPanel.machine, {
    getBoundaryEl: () => boundaryRef.current,
  })
  ```

- [`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where there was no way to open a dialog without moving
  focus.

  - `initialFocusEl` can now return `false` to skip moving focus. Returning `null` uses the default.
  - Fixed issue where the popover's `autoFocus={false}` was ignored for modal popovers.

  ```jsx
  const service = useMachine(dialog.machine, {
    initialFocusEl: () => false,
  })
  ```

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0
  - @zag-js/rect-utils@1.45.0

## 1.44.0

### Patch Changes

- [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `api.setOpen` ignoring a second call made in the same tick.
  `setOpen(true)` immediately followed by `setOpen(false)` left the component open instead of closed, and only worked if
  you awaited a microtask between the two calls.

  The last call in a tick now wins, and calling `setOpen` repeatedly with the same value still invokes `onOpenChange`
  once. Drawer's `api.setSnapPoint` had the same problem and behaves the same way now.

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/utils@1.44.0
  - @zag-js/rect-utils@1.44.0

## 1.43.3

### Patch Changes

- [`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Write optional properties as explicit `?: T | undefined` instead
  of wrapping them in `Partial` from `@zag-js/types`.

  That export shadowed the built-in `Partial`, which changed what `Partial<T>` meant in every file importing it and
  broke `@vue/compiler-sfc` on `interface X extends Partial<Y>`. Types like `IntlTranslations` and `ElementIds` are now
  plain interfaces. Passing a single translation key still works.

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3
  - @zag-js/dom-query@1.43.3
  - @zag-js/core@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3
  - @zag-js/rect-utils@1.43.3

## 1.43.2

### Patch Changes

- [`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `translations` prop requiring every `IntlTranslations`
  message. You can pass one key and the rest fall back to the defaults (fixes
  [#3287](https://github.com/chakra-ui/zag/issues/3287)).

  `@zag-js/types` now exports a `Partial` that allows `undefined` on optional keys, matching
  `exactOptionalPropertyTypes`.

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/anatomy@1.43.2
  - @zag-js/rect-utils@1.43.2

## 1.43.1

### Patch Changes

- [#3246](https://github.com/chakra-ui/zag/pull/3246)
  [`c372ce6`](https://github.com/chakra-ui/zag/commit/c372ce6ac753be1d6988b3cc411f2ef6dd6caf13) Thanks
  [@FrancoKaddour](https://github.com/FrancoKaddour)! - Fix panel stacking when several panels are open:

  - Closing a panel now removes it from the stack, so the next panel becomes topmost.
  - Stack order now applies to the positioner, so focusing a panel raises it above its siblings.

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1
  - @zag-js/rect-utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/popper@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/store@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0
  - @zag-js/rect-utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/store@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/popper@1.42.0
  - @zag-js/rect-utils@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/store@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/popper@1.41.2
  - @zag-js/rect-utils@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/store@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/popper@1.41.1
  - @zag-js/rect-utils@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`0973473`](https://github.com/chakra-ui/zag/commit/09734734e78624f13b1a2d0fcf56c94a3b3ed6a7),
  [`020d79d`](https://github.com/chakra-ui/zag/commit/020d79d057438ba841c9fe1a88504938c23efe73),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/popper@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/store@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0
  - @zag-js/rect-utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/store@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/popper@1.40.0
  - @zag-js/rect-utils@1.40.0

## 1.39.1

### Patch Changes

- [`925e1b4`](https://github.com/chakra-ui/zag/commit/925e1b4a33793b2e027fd8c67e8ccebe23e0e0e5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `initialFocusEl`, `finalFocusEl`, and `restoreFocus` props for
  focus management when the panel opens or closes.

- Updated dependencies [[`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82)]:
  - @zag-js/popper@1.39.1
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/store@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/rect-utils@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/store@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/popper@1.39.0
  - @zag-js/rect-utils@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/store@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/popper@1.38.2
  - @zag-js/rect-utils@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6),
  [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/popper@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/store@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/rect-utils@1.38.1

## 1.38.0

### Patch Changes

- [`696541d`](https://github.com/chakra-ui/zag/commit/696541d1369d896574ffe77fd6e07b1f6194f74e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `closeOnEscape` not working when focus is on a child element
  (e.g., input) inside the panel.

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/popper@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/store@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0
  - @zag-js/rect-utils@1.38.0

## 1.37.0

### Patch Changes

- [`fc64b64`](https://github.com/chakra-ui/zag/commit/fc64b64b9f1c01cfc0cef9d529c1b099e15b549e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `Escape` during drag or resize so floating panels restore
  their previous position or size correctly in non-React frameworks.
- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/store@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/popper@1.37.0
  - @zag-js/rect-utils@1.37.0

## 1.36.0

### Patch Changes

- [`3990e97`](https://github.com/chakra-ui/zag/commit/3990e97dcb5d1708d492b7f3944e71bd4595e039) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix controlled floating panel behavior.
  - Fix `open` taking precedence over `defaultOpen` during initialization
  - Fix `api.setPosition` and `api.setSize` to work independently of drag/resize state
  - Fix React `Maximum update depth exceeded` when content uses `ResizeObserver`
  - Fix maximize/minimize restore reverting to `(0, 0)` in controlled mode
  - Fix Escape during drag/resize to cancel and revert to original position/size

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/popper@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/store@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0
  - @zag-js/rect-utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/store@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/popper@1.35.3
  - @zag-js/rect-utils@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/popper@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/store@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/rect-utils@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/store@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/popper@1.35.1
  - @zag-js/rect-utils@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/store@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/popper@1.35.0
  - @zag-js/rect-utils@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/store@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/popper@1.34.1
  - @zag-js/rect-utils@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies [[`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c)]:
  - @zag-js/popper@1.34.0
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/store@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/rect-utils@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/store@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/popper@1.33.1
  - @zag-js/rect-utils@1.33.1

## 1.33.0

### Patch Changes

- [`d1c5574`](https://github.com/chakra-ui/zag/commit/d1c5574f1b4a5bc4b474fb12d267e42a360174fa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where double-clicking title bar while minimized would
  incorrectly maximize instead of restore.

- Updated dependencies []:
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/store@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/popper@1.33.0
  - @zag-js/rect-utils@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/store@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dom-query@1.32.0
  - @zag-js/popper@1.32.0
  - @zag-js/rect-utils@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/store@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/popper@1.31.1
  - @zag-js/rect-utils@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/store@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/popper@1.31.0
  - @zag-js/rect-utils@1.31.0

## 1.30.0

### Patch Changes

- [#2874](https://github.com/chakra-ui/zag/pull/2874)
  [`d3ff8df`](https://github.com/chakra-ui/zag/commit/d3ff8df0102f26e3766798c17438772c0e7f7f12) Thanks
  [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix issue where `dir` prop is ignored. The `dir`
  attribute is now properly delegated to all floating panel parts.

- [`8e85a18`](https://github.com/chakra-ui/zag/commit/8e85a1814a32fb9066dfce449021603f024eca70) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure double-click behavior doesn't trigger when
  `resizable={false}` is set.
  - Double-click behavior now checks `event.defaultPrevented` to allow users to prevent the default behavior by calling
    `event.preventDefault()`.
- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/store@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/popper@1.30.0
  - @zag-js/rect-utils@1.30.0

## 1.29.1

### Patch Changes

- [#2863](https://github.com/chakra-ui/zag/pull/2863)
  [`f3d2626`](https://github.com/chakra-ui/zag/commit/f3d2626a52b73698f91507dd26a783a151e4f1fe) Thanks
  [@Hugos68](https://github.com/Hugos68)! - fix: floating panel, set resize trigger with `n` axis to `top: 0`
  explicitely

- [#2861](https://github.com/chakra-ui/zag/pull/2861)
  [`ccc62cc`](https://github.com/chakra-ui/zag/commit/ccc62ccd6f5d9a7c0182dc65ae8a69187f054fc2) Thanks
  [@Hugos68](https://github.com/Hugos68)! - bugfix: `draggable` and `resizable` were not respected when set to `false`

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/store@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/popper@1.29.1
  - @zag-js/rect-utils@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/store@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/popper@1.29.0
  - @zag-js/rect-utils@1.29.0

## 1.28.0

### Patch Changes

- [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use shared `ResizeObserver` implementation across all
  machines. This significantly improves performance by using a single observer instance with `WeakMap` based
  subscriptions instead of creating separate observers for each component instance.
- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`3e55dac`](https://github.com/chakra-ui/zag/commit/3e55dac84f37741cfef965fb6ae7e43d2860f3d5),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/store@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/popper@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/utils@1.28.0
  - @zag-js/rect-utils@1.28.0

## 1.27.1

### Patch Changes

- [#2822](https://github.com/chakra-ui/zag/pull/2822)
  [`a372b95`](https://github.com/chakra-ui/zag/commit/a372b955911f78632665c7df86365414f64ac1f0) Thanks
  [@nelsonlaidev](https://github.com/nelsonlaidev)! - Export missing types

- Updated dependencies []:
  - @zag-js/anatomy@1.27.1
  - @zag-js/core@1.27.1
  - @zag-js/store@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/utils@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/popper@1.27.1
  - @zag-js/rect-utils@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/popper@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/store@1.27.0
  - @zag-js/types@1.27.0
  - @zag-js/rect-utils@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/store@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/popper@1.26.5
  - @zag-js/rect-utils@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/store@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/popper@1.26.4
  - @zag-js/rect-utils@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/store@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/popper@1.26.3
  - @zag-js/rect-utils@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/store@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/popper@1.26.2
  - @zag-js/rect-utils@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/store@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/popper@1.26.1
  - @zag-js/rect-utils@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/store@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/popper@1.26.0
  - @zag-js/rect-utils@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/store@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/popper@1.25.0
  - @zag-js/rect-utils@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/store@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/popper@1.24.2
  - @zag-js/rect-utils@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/store@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/popper@1.24.1
  - @zag-js/rect-utils@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/store@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/popper@1.24.0
  - @zag-js/rect-utils@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/popper@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/store@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/utils@1.23.0
  - @zag-js/rect-utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/store@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/dismissable@1.22.1
  - @zag-js/dom-query@1.22.1
  - @zag-js/popper@1.22.1
  - @zag-js/rect-utils@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies [[`c1f9b45`](https://github.com/chakra-ui/zag/commit/c1f9b45cf71308b1376fc70d0c5b785fd0a8e275)]:
  - @zag-js/dismissable@1.22.0
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/store@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/popper@1.22.0
  - @zag-js/rect-utils@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/store@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dismissable@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/popper@1.21.9
  - @zag-js/rect-utils@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/dismissable@1.21.8
  - @zag-js/popper@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/store@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/utils@1.21.8
  - @zag-js/rect-utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/store@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/dismissable@1.21.7
  - @zag-js/dom-query@1.21.7
  - @zag-js/popper@1.21.7
  - @zag-js/rect-utils@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/store@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dismissable@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/popper@1.21.6
  - @zag-js/rect-utils@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/store@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dismissable@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/popper@1.21.5
  - @zag-js/rect-utils@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/store@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dismissable@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/popper@1.21.4
  - @zag-js/rect-utils@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/store@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dismissable@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/popper@1.21.3
  - @zag-js/rect-utils@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/store@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dismissable@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/popper@1.21.2
  - @zag-js/rect-utils@1.21.2

## 1.21.1

### Patch Changes

- [#2601](https://github.com/chakra-ui/zag/pull/2601)
  [`1248b86`](https://github.com/chakra-ui/zag/commit/1248b8632753633bf6dea48db24f7132f38cda3c) Thanks
  [@anubra266](https://github.com/anubra266)! - Add data attributes for floating panel stage status

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/store@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dismissable@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/popper@1.21.1
  - @zag-js/rect-utils@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/store@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dismissable@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/popper@1.21.0
  - @zag-js/rect-utils@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/store@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dismissable@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/popper@1.20.1
  - @zag-js/rect-utils@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/store@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dismissable@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/popper@1.20.0
  - @zag-js/rect-utils@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/store@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dismissable@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/popper@1.19.0
  - @zag-js/rect-utils@1.19.0

## 1.18.5

### Patch Changes

- [`59a7bfb`](https://github.com/chakra-ui/zag/commit/59a7bfb7215b4c9d13d11487f50ad852cd8347a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue destructuring returned api could throw an ESLint
  `unbound-method` warning

- Updated dependencies [[`218ab81`](https://github.com/chakra-ui/zag/commit/218ab81e6453356a3bbd5e5eb612d9b671f84323)]:
  - @zag-js/popper@1.18.5
  - @zag-js/anatomy@1.18.5
  - @zag-js/core@1.18.5
  - @zag-js/store@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/dismissable@1.18.5
  - @zag-js/dom-query@1.18.5
  - @zag-js/rect-utils@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/store@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dismissable@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/popper@1.18.4
  - @zag-js/rect-utils@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/store@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dismissable@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/popper@1.18.3
  - @zag-js/rect-utils@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/dismissable@1.18.2
  - @zag-js/popper@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/store@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/dom-query@1.18.2
  - @zag-js/rect-utils@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/store@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dismissable@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/popper@1.18.1
  - @zag-js/rect-utils@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/store@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dismissable@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/popper@1.18.0
  - @zag-js/rect-utils@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/store@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dismissable@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/popper@1.17.4
  - @zag-js/rect-utils@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/store@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dismissable@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/popper@1.17.3
  - @zag-js/rect-utils@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/store@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dismissable@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/popper@1.17.2
  - @zag-js/rect-utils@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/store@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dismissable@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/popper@1.17.1
  - @zag-js/rect-utils@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/store@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dismissable@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/popper@1.17.0
  - @zag-js/rect-utils@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/dismissable@1.16.0
  - @zag-js/popper@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/store@1.16.0
  - @zag-js/utils@1.16.0
  - @zag-js/rect-utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/store@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dismissable@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/popper@1.15.7
  - @zag-js/rect-utils@1.15.7

## 1.15.6

### Patch Changes

- [`96adb68`](https://github.com/chakra-ui/zag/commit/96adb68ab9e07828ca4686461eaff487b4e899b0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure pointerdown or click event handlers only execute when the
  main button is clicked

- Updated dependencies []:
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/store@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dismissable@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/popper@1.15.6
  - @zag-js/rect-utils@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/store@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dismissable@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/popper@1.15.5
  - @zag-js/rect-utils@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/dismissable@1.15.4
  - @zag-js/popper@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/store@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/utils@1.15.4
  - @zag-js/rect-utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/store@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/dismissable@1.15.3
  - @zag-js/dom-query@1.15.3
  - @zag-js/popper@1.15.3
  - @zag-js/rect-utils@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/store@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dismissable@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/popper@1.15.2
  - @zag-js/rect-utils@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/store@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dismissable@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/popper@1.15.1
  - @zag-js/rect-utils@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/store@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dismissable@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/popper@1.15.0
  - @zag-js/rect-utils@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/store@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dismissable@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/popper@1.14.0
  - @zag-js/rect-utils@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/store@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dismissable@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/popper@1.13.1
  - @zag-js/rect-utils@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/store@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dismissable@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/popper@1.13.0
  - @zag-js/rect-utils@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/store@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dismissable@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/popper@1.12.4
  - @zag-js/rect-utils@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/store@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dismissable@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/popper@1.12.3
  - @zag-js/rect-utils@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/store@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dismissable@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/popper@1.12.2
  - @zag-js/rect-utils@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/store@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dismissable@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/popper@1.12.1
  - @zag-js/rect-utils@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/store@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dismissable@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/popper@1.12.0
  - @zag-js/rect-utils@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/store@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dismissable@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/popper@1.11.0
  - @zag-js/rect-utils@1.11.0

## 1.10.0

### Patch Changes

- [`2c9784e`](https://github.com/chakra-ui/zag/commit/2c9784e6c095686f91f7c326cbbc99ae71e0cb20) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where clicking the trigger when panel is open, doesn't
  close the panel

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/store@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dismissable@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/popper@1.10.0
  - @zag-js/rect-utils@1.10.0

## 1.9.3

### Patch Changes

- [`d70fd3f`](https://github.com/chakra-ui/zag/commit/d70fd3f9c66a217a6a4cae44f5adaf6d10c5a393) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Set default strategy to `fixed`
  - Implement controlled open/close state
  - Constraint the mouse movement to the boundary rect
- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/store@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dismissable@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/popper@1.9.3
  - @zag-js/rect-utils@1.9.3

## 1.9.2

### Patch Changes

- [`dbf331c`](https://github.com/chakra-ui/zag/commit/dbf331c8f2bed95218d88a20cad1ab9137ad5b0b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Export missing types from floating panel

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/store@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dismissable@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/popper@1.9.2
  - @zag-js/rect-utils@1.9.2

## 1.9.1

### Patch Changes

- [`ce12bbd`](https://github.com/chakra-ui/zag/commit/ce12bbd7466bfe4f724634898e1b84c003ce91ce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Update floating panel APIs
  - Fix issue where position and size were not synchronized correctly
- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/store@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dismissable@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/popper@1.9.1
  - @zag-js/rect-utils@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/store@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dismissable@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/popper@1.9.0
  - @zag-js/rect-utils@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/dismissable@1.8.2
  - @zag-js/popper@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/store@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2
  - @zag-js/rect-utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/dismissable@1.8.1
  - @zag-js/popper@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/store@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1
  - @zag-js/rect-utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/dismissable@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/store@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/popper@1.8.0
  - @zag-js/rect-utils@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/store@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dismissable@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/popper@1.7.0
  - @zag-js/rect-utils@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/store@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dismissable@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/popper@1.6.2
  - @zag-js/rect-utils@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/store@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dismissable@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/popper@1.6.1
  - @zag-js/rect-utils@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/store@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dismissable@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/popper@1.6.0
  - @zag-js/rect-utils@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/store@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dismissable@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/popper@1.5.0
  - @zag-js/rect-utils@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/store@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dismissable@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/popper@1.4.2
  - @zag-js/rect-utils@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/store@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dismissable@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/popper@1.4.1
  - @zag-js/rect-utils@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/store@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dismissable@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/popper@1.4.0
  - @zag-js/rect-utils@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/dismissable@1.3.3
  - @zag-js/popper@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/store@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/dom-query@1.3.3
  - @zag-js/rect-utils@1.3.3

## 1.3.2

### Patch Changes

- [`db63d0b`](https://github.com/chakra-ui/zag/commit/db63d0b6e8eb030f60b2578e88cfcd226bfa2ccc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Prevent stale closure in `api.setOpen(...)` methods

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/store@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dismissable@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/popper@1.3.2
  - @zag-js/rect-utils@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/store@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dismissable@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/popper@1.3.1
  - @zag-js/rect-utils@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/store@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dismissable@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/popper@1.3.0
  - @zag-js/rect-utils@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/store@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dismissable@1.2.1
  - @zag-js/dom-query@1.2.1
  - @zag-js/popper@1.2.1
  - @zag-js/rect-utils@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/store@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dismissable@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/popper@1.2.0
  - @zag-js/rect-utils@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/store@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dismissable@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/popper@1.1.0
  - @zag-js/rect-utils@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/store@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dismissable@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/popper@1.0.2
  - @zag-js/rect-utils@1.0.2

## 1.0.1

### Patch Changes

- [`9883753`](https://github.com/chakra-ui/zag/commit/98837532c3b9c3f3698eee4e158e4318194361f6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `<component>.Machine` type to help when typecasting generic
  components like combobox and select.

  Here's an example of the combobox component:

  ```ts
  interface Item {
    code: string
    label: string
  }

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
  })
  ```

- Updated dependencies []:
  - @zag-js/anatomy@1.0.1
  - @zag-js/core@1.0.1
  - @zag-js/store@1.0.1
  - @zag-js/types@1.0.1
  - @zag-js/utils@1.0.1
  - @zag-js/dismissable@1.0.1
  - @zag-js/dom-query@1.0.1
  - @zag-js/popper@1.0.1
  - @zag-js/rect-utils@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/store@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dismissable@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/popper@1.0.0
  - @zag-js/rect-utils@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies [[`7519355`](https://github.com/chakra-ui/zag/commit/7519355cca15c10c90f47c30aaa3e8041b7089e8)]:
  - @zag-js/dismissable@0.82.2
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/store@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/popper@0.82.2
  - @zag-js/rect-utils@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/store@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dismissable@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/popper@0.82.1
  - @zag-js/rect-utils@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/store@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dismissable@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/popper@0.82.0
  - @zag-js/rect-utils@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/dismissable@0.81.2
  - @zag-js/popper@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/store@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/utils@0.81.2
  - @zag-js/rect-utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/store@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dismissable@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/popper@0.81.1
  - @zag-js/rect-utils@0.81.1

## 0.81.0

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/dismissable@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/popper@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/store@0.81.0
  - @zag-js/utils@0.81.0
  - @zag-js/rect-utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dismissable@0.80.0
  - @zag-js/dom-event@0.80.0
  - @zag-js/popper@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/store@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/utils@0.80.0
  - @zag-js/numeric-range@0.80.0
  - @zag-js/rect-utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies [[`5fa08c5`](https://github.com/chakra-ui/zag/commit/5fa08c5f8894d6b23570fcd9e2c7bc1ca3d50f01)]:
  - @zag-js/popper@0.79.3
  - @zag-js/dismissable@0.79.3
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/store@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-event@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/numeric-range@0.79.3
  - @zag-js/rect-utils@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2
  - @zag-js/dismissable@0.79.2
  - @zag-js/dom-event@0.79.2
  - @zag-js/popper@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/store@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/utils@0.79.2
  - @zag-js/numeric-range@0.79.2
  - @zag-js/rect-utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/store@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dismissable@0.79.1
  - @zag-js/dom-event@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/numeric-range@0.79.1
  - @zag-js/popper@0.79.1
  - @zag-js/rect-utils@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/store@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dismissable@0.79.0
  - @zag-js/dom-event@0.79.0
  - @zag-js/dom-query@0.79.0
  - @zag-js/numeric-range@0.79.0
  - @zag-js/popper@0.79.0
  - @zag-js/rect-utils@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/store@0.78.3
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dismissable@0.78.3
  - @zag-js/dom-event@0.78.3
  - @zag-js/dom-query@0.78.3
  - @zag-js/numeric-range@0.78.3
  - @zag-js/popper@0.78.3
  - @zag-js/rect-utils@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/dismissable@0.78.2
  - @zag-js/dom-event@0.78.2
  - @zag-js/popper@0.78.2
  - @zag-js/anatomy@0.78.2
  - @zag-js/core@0.78.2
  - @zag-js/store@0.78.2
  - @zag-js/types@0.78.2
  - @zag-js/utils@0.78.2
  - @zag-js/numeric-range@0.78.2
  - @zag-js/rect-utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.1
  - @zag-js/core@0.78.1
  - @zag-js/store@0.78.1
  - @zag-js/types@0.78.1
  - @zag-js/utils@0.78.1
  - @zag-js/dismissable@0.78.1
  - @zag-js/dom-event@0.78.1
  - @zag-js/dom-query@0.78.1
  - @zag-js/numeric-range@0.78.1
  - @zag-js/popper@0.78.1
  - @zag-js/rect-utils@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/store@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dismissable@0.78.0
  - @zag-js/dom-event@0.78.0
  - @zag-js/dom-query@0.78.0
  - @zag-js/numeric-range@0.78.0
  - @zag-js/popper@0.78.0
  - @zag-js/rect-utils@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/store@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dismissable@0.77.1
  - @zag-js/dom-event@0.77.1
  - @zag-js/dom-query@0.77.1
  - @zag-js/numeric-range@0.77.1
  - @zag-js/popper@0.77.1
  - @zag-js/rect-utils@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/dismissable@0.77.0
  - @zag-js/dom-event@0.77.0
  - @zag-js/popper@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/store@0.77.0
  - @zag-js/types@0.77.0
  - @zag-js/numeric-range@0.77.0
  - @zag-js/rect-utils@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/store@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/dismissable@0.76.0
  - @zag-js/dom-event@0.76.0
  - @zag-js/dom-query@0.76.0
  - @zag-js/numeric-range@0.76.0
  - @zag-js/popper@0.76.0
  - @zag-js/rect-utils@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/store@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dismissable@0.75.0
  - @zag-js/dom-event@0.75.0
  - @zag-js/dom-query@0.75.0
  - @zag-js/numeric-range@0.75.0
  - @zag-js/popper@0.75.0
  - @zag-js/rect-utils@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/store@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dismissable@0.74.2
  - @zag-js/dom-event@0.74.2
  - @zag-js/dom-query@0.74.2
  - @zag-js/numeric-range@0.74.2
  - @zag-js/popper@0.74.2
  - @zag-js/rect-utils@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/store@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dismissable@0.74.1
  - @zag-js/dom-event@0.74.1
  - @zag-js/dom-query@0.74.1
  - @zag-js/numeric-range@0.74.1
  - @zag-js/popper@0.74.1
  - @zag-js/rect-utils@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/store@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dismissable@0.74.0
  - @zag-js/dom-event@0.74.0
  - @zag-js/dom-query@0.74.0
  - @zag-js/numeric-range@0.74.0
  - @zag-js/popper@0.74.0
  - @zag-js/rect-utils@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/store@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dismissable@0.73.1
  - @zag-js/dom-event@0.73.1
  - @zag-js/dom-query@0.73.1
  - @zag-js/numeric-range@0.73.1
  - @zag-js/popper@0.73.1
  - @zag-js/rect-utils@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.73.0
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/store@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-event@0.73.0
  - @zag-js/dom-query@0.73.0
  - @zag-js/numeric-range@0.73.0
  - @zag-js/popper@0.73.0
  - @zag-js/rect-utils@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/store@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dismissable@0.72.0
  - @zag-js/dom-event@0.72.0
  - @zag-js/dom-query@0.72.0
  - @zag-js/numeric-range@0.72.0
  - @zag-js/popper@0.72.0
  - @zag-js/rect-utils@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/anatomy@0.71.0
  - @zag-js/store@0.71.0
  - @zag-js/types@0.71.0
  - @zag-js/utils@0.71.0
  - @zag-js/dismissable@0.71.0
  - @zag-js/dom-event@0.71.0
  - @zag-js/dom-query@0.71.0
  - @zag-js/numeric-range@0.71.0
  - @zag-js/popper@0.71.0
  - @zag-js/rect-utils@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/store@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dismissable@0.70.0
  - @zag-js/dom-event@0.70.0
  - @zag-js/dom-query@0.70.0
  - @zag-js/numeric-range@0.70.0
  - @zag-js/popper@0.70.0
  - @zag-js/rect-utils@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-event@0.69.0
  - @zag-js/dom-query@0.69.0
  - @zag-js/dismissable@0.69.0
  - @zag-js/popper@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/store@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/utils@0.69.0
  - @zag-js/numeric-range@0.69.0
  - @zag-js/rect-utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/store@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dismissable@0.68.1
  - @zag-js/dom-event@0.68.1
  - @zag-js/dom-query@0.68.1
  - @zag-js/numeric-range@0.68.1
  - @zag-js/popper@0.68.1
  - @zag-js/rect-utils@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies [[`74d1848`](https://github.com/chakra-ui/zag/commit/74d18489fb64d53539fc62e5cfce7c5906720254)]:
  - @zag-js/popper@0.68.0
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/store@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dismissable@0.68.0
  - @zag-js/dom-event@0.68.0
  - @zag-js/dom-query@0.68.0
  - @zag-js/numeric-range@0.68.0
  - @zag-js/rect-utils@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/store@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dismissable@0.67.0
  - @zag-js/dom-event@0.67.0
  - @zag-js/dom-query@0.67.0
  - @zag-js/numeric-range@0.67.0
  - @zag-js/popper@0.67.0
  - @zag-js/rect-utils@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/store@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dismissable@0.66.1
  - @zag-js/dom-event@0.66.1
  - @zag-js/dom-query@0.66.1
  - @zag-js/numeric-range@0.66.1
  - @zag-js/popper@0.66.1
  - @zag-js/rect-utils@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies [[`54094ab`](https://github.com/chakra-ui/zag/commit/54094ab5005301b1f00ce062a7298b2399fa2b31)]:
  - @zag-js/popper@0.66.0
  - @zag-js/dismissable@0.66.0
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/store@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/dom-event@0.66.0
  - @zag-js/dom-query@0.66.0
  - @zag-js/numeric-range@0.66.0
  - @zag-js/rect-utils@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/store@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/dismissable@0.65.1
  - @zag-js/dom-event@0.65.1
  - @zag-js/dom-query@0.65.1
  - @zag-js/numeric-range@0.65.1
  - @zag-js/popper@0.65.1
  - @zag-js/rect-utils@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/store@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dismissable@0.65.0
  - @zag-js/dom-event@0.65.0
  - @zag-js/dom-query@0.65.0
  - @zag-js/numeric-range@0.65.0
  - @zag-js/popper@0.65.0
  - @zag-js/rect-utils@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/store@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dismissable@0.64.0
  - @zag-js/dom-event@0.64.0
  - @zag-js/dom-query@0.64.0
  - @zag-js/numeric-range@0.64.0
  - @zag-js/popper@0.64.0
  - @zag-js/rect-utils@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/dismissable@0.63.0
  - @zag-js/dom-event@0.63.0
  - @zag-js/popper@0.63.0
  - @zag-js/anatomy@0.63.0
  - @zag-js/core@0.63.0
  - @zag-js/store@0.63.0
  - @zag-js/types@0.63.0
  - @zag-js/utils@0.63.0
  - @zag-js/numeric-range@0.63.0
  - @zag-js/rect-utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/anatomy@0.62.1
  - @zag-js/store@0.62.1
  - @zag-js/types@0.62.1
  - @zag-js/utils@0.62.1
  - @zag-js/dismissable@0.62.1
  - @zag-js/dom-event@0.62.1
  - @zag-js/dom-query@0.62.1
  - @zag-js/numeric-range@0.62.1
  - @zag-js/popper@0.62.1
  - @zag-js/rect-utils@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/store@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dismissable@0.62.0
  - @zag-js/dom-event@0.62.0
  - @zag-js/dom-query@0.62.0
  - @zag-js/numeric-range@0.62.0
  - @zag-js/popper@0.62.0
  - @zag-js/rect-utils@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/store@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dismissable@0.61.1
  - @zag-js/dom-event@0.61.1
  - @zag-js/dom-query@0.61.1
  - @zag-js/numeric-range@0.61.1
  - @zag-js/popper@0.61.1
  - @zag-js/rect-utils@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/store@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dismissable@0.61.0
  - @zag-js/dom-event@0.61.0
  - @zag-js/dom-query@0.61.0
  - @zag-js/numeric-range@0.61.0
  - @zag-js/popper@0.61.0
  - @zag-js/rect-utils@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies [[`49bf73b`](https://github.com/chakra-ui/zag/commit/49bf73b7119bdd5dfd40d33119c3543626e201f0)]:
  - @zag-js/store@0.60.0
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dismissable@0.60.0
  - @zag-js/dom-event@0.60.0
  - @zag-js/dom-query@0.60.0
  - @zag-js/numeric-range@0.60.0
  - @zag-js/popper@0.60.0
  - @zag-js/rect-utils@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/store@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dismissable@0.59.0
  - @zag-js/dom-event@0.59.0
  - @zag-js/dom-query@0.59.0
  - @zag-js/numeric-range@0.59.0
  - @zag-js/popper@0.59.0
  - @zag-js/rect-utils@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/store@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dismissable@0.58.3
  - @zag-js/dom-event@0.58.3
  - @zag-js/dom-query@0.58.3
  - @zag-js/numeric-range@0.58.3
  - @zag-js/popper@0.58.3
  - @zag-js/rect-utils@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/store@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dismissable@0.58.2
  - @zag-js/dom-event@0.58.2
  - @zag-js/dom-query@0.58.2
  - @zag-js/numeric-range@0.58.2
  - @zag-js/popper@0.58.2
  - @zag-js/rect-utils@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/store@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dismissable@0.58.1
  - @zag-js/dom-event@0.58.1
  - @zag-js/dom-query@0.58.1
  - @zag-js/numeric-range@0.58.1
  - @zag-js/popper@0.58.1
  - @zag-js/rect-utils@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/dismissable@0.58.0
  - @zag-js/dom-event@0.58.0
  - @zag-js/popper@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/store@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/utils@0.58.0
  - @zag-js/numeric-range@0.58.0
  - @zag-js/rect-utils@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.57.0
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/store@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/dom-event@0.57.0
  - @zag-js/dom-query@0.57.0
  - @zag-js/numeric-range@0.57.0
  - @zag-js/popper@0.57.0
  - @zag-js/rect-utils@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/store@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dismissable@0.56.1
  - @zag-js/dom-event@0.56.1
  - @zag-js/dom-query@0.56.1
  - @zag-js/numeric-range@0.56.1
  - @zag-js/popper@0.56.1
  - @zag-js/rect-utils@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/store@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dismissable@0.56.0
  - @zag-js/dom-event@0.56.0
  - @zag-js/dom-query@0.56.0
  - @zag-js/numeric-range@0.56.0
  - @zag-js/popper@0.56.0
  - @zag-js/rect-utils@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/store@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dismissable@0.55.0
  - @zag-js/dom-event@0.55.0
  - @zag-js/dom-query@0.55.0
  - @zag-js/numeric-range@0.55.0
  - @zag-js/popper@0.55.0
  - @zag-js/rect-utils@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/store@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dismissable@0.54.0
  - @zag-js/dom-event@0.54.0
  - @zag-js/dom-query@0.54.0
  - @zag-js/numeric-range@0.54.0
  - @zag-js/popper@0.54.0
  - @zag-js/rect-utils@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/store@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dismissable@0.53.0
  - @zag-js/dom-event@0.53.0
  - @zag-js/dom-query@0.53.0
  - @zag-js/numeric-range@0.53.0
  - @zag-js/popper@0.53.0
  - @zag-js/rect-utils@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/store@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dismissable@0.52.0
  - @zag-js/dom-event@0.52.0
  - @zag-js/dom-query@0.52.0
  - @zag-js/numeric-range@0.52.0
  - @zag-js/popper@0.52.0
  - @zag-js/rect-utils@0.52.0

## 0.51.2

### Patch Changes

- [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where keydown event might not fire in React due to
  `nativeEvent` currentTarget not been set sometimes.

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c),
  [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/core@0.51.2
  - @zag-js/dom-event@0.51.2
  - @zag-js/dom-query@0.51.2
  - @zag-js/dismissable@0.51.2
  - @zag-js/popper@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/store@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/utils@0.51.2
  - @zag-js/numeric-range@0.51.2
  - @zag-js/rect-utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/store@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/dismissable@0.51.1
  - @zag-js/dom-event@0.51.1
  - @zag-js/dom-query@0.51.1
  - @zag-js/numeric-range@0.51.1
  - @zag-js/popper@0.51.1
  - @zag-js/rect-utils@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/store@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dismissable@0.51.0
  - @zag-js/dom-event@0.51.0
  - @zag-js/dom-query@0.51.0
  - @zag-js/numeric-range@0.51.0
  - @zag-js/popper@0.51.0
  - @zag-js/rect-utils@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies [[`6784564`](https://github.com/chakra-ui/zag/commit/678456443f1ae958bb93bee8448e04a4ff2ce238)]:
  - @zag-js/popper@0.50.0
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/store@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dismissable@0.50.0
  - @zag-js/dom-event@0.50.0
  - @zag-js/dom-query@0.50.0
  - @zag-js/numeric-range@0.50.0
  - @zag-js/rect-utils@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dismissable@0.49.0
  - @zag-js/dom-event@0.49.0
  - @zag-js/dom-query@0.49.0
  - @zag-js/numeric-range@0.49.0
  - @zag-js/popper@0.49.0
  - @zag-js/rect-utils@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dismissable@0.48.0
  - @zag-js/dom-event@0.48.0
  - @zag-js/dom-query@0.48.0
  - @zag-js/numeric-range@0.48.0
  - @zag-js/popper@0.48.0
  - @zag-js/rect-utils@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dismissable@0.47.0
  - @zag-js/dom-event@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/numeric-range@0.47.0
  - @zag-js/popper@0.47.0
  - @zag-js/rect-utils@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dismissable@0.46.0
  - @zag-js/dom-event@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/numeric-range@0.46.0
  - @zag-js/popper@0.46.0
  - @zag-js/rect-utils@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dismissable@0.45.0
  - @zag-js/dom-event@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/numeric-range@0.45.0
  - @zag-js/popper@0.45.0
  - @zag-js/rect-utils@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dismissable@0.44.0
  - @zag-js/dom-event@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/numeric-range@0.44.0
  - @zag-js/popper@0.44.0
  - @zag-js/rect-utils@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dismissable@0.43.0
  - @zag-js/dom-event@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/numeric-range@0.43.0
  - @zag-js/popper@0.43.0
  - @zag-js/rect-utils@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [[`6122eee`](https://github.com/chakra-ui/zag/commit/6122eee55632899cbaa3cb5505625a25df57f7ce)]:
  - @zag-js/dom-event@0.42.0
  - @zag-js/dismissable@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/numeric-range@0.42.0
  - @zag-js/popper@0.42.0
  - @zag-js/rect-utils@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`e47d60d`](https://github.com/chakra-ui/zag/commit/e47d60d2d9357eb24331d12f330d46e2f545f45d)]:
  - @zag-js/dismissable@0.41.0
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-event@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/numeric-range@0.41.0
  - @zag-js/popper@0.41.0
  - @zag-js/rect-utils@0.41.0

## 0.40.0

### Minor Changes

- [#1363](https://github.com/chakra-ui/zag/pull/1363)
  [`f54a61b`](https://github.com/chakra-ui/zag/commit/f54a61b4c55da427d5a139d8d4383fc2c5c467d5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Introduce new floating panel machine for draggable and resizable
  panels

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dismissable@0.40.0
  - @zag-js/dom-event@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/numeric-range@0.40.0
  - @zag-js/popper@0.40.0
  - @zag-js/rect-utils@0.40.0
