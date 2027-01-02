# @zag-js/dom-query

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `getItemEls` to `trackFocusRecovery` to move focus
  to the nearest item when the focused one goes away.

  - Add `getDismissablePositionerStyle`, and `blocking` to the layer snapshot, for a positioner that covers the page.

  - Add `isSelectAllKey` to check for Cmd + A on macOS and Ctrl + A elsewhere.

  - **Dialog, Drawer, Popover**: Fix `dismissable={isDismissedFromInside}` throwing when rendered from a React server
    component.

  - **Dialog, Drawer, Popover**: Fix the missing focus ring on the trigger after closing with the keyboard.

  - **Dialog, Drawer, Popover**: Fix focus going to the modal underneath, not the trigger, when a nested modal closes
    right after it opens.

  - **Dialog, Drawer, Menu, Popover**: Fix focus being lost when a modal popup stays open after a press outside.

  - **Dialog, Drawer, Menu, Popover**: Fix focus being lost on close when the trigger was hidden or disabled while open.
    It moves to the nearest control.

  - **Dialog, Drawer, Popover, Tour**: Fix Tab not scrolling to an off-screen element when it wraps or leaves a
    portalled popup.

  - **Date Picker**: Fix arrow keys doing nothing after switching between days, months and years.

  - **Autocomplete**: Fix a form reset keeping the typed text instead of restoring the initial value.

  - **Grid List, Tree View**: Fix an item being focused or selected when a button inside it is clicked and removes
    itself or the item.

  - Fix `autoResizeInput` keeping its old width when the value is set from code, the form resets or a web font loads.

  - Make `autoResizeInput` fit the placeholder while the input is empty, including its `::placeholder` font.

  - Fix `autoResizeInput` cutting off text with `word-spacing` or `font-variation-settings`.

  - Fix `autoResizeInput` copying a password into the page as hidden text. It now measures dots.

  - Add `clearCustomValidity` to `@zag-js/dom-query/form`.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Let frame and timer helpers, like `raf` and `Timeout`,
  run in a given window instead of the main page.
- Updated dependencies [[`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Change `getScrollParent` to return the nearest ancestor
  that can scroll right now, with new `axis` and `stop` options.

  - Remove `getNearestScrollableAncestor`; use `getScrollParent`.

  - Support `focus({ focusVisible })` to force focus rings on or off.

  - Add `trackPageFocus` to report the user leaving and returning to the page, across same-origin frames.

  - Add `isElementHidden` to check for `hidden`, `display: none`, `visibility: hidden` or `inert`.

  - Add `closeWatcher` to dismissable layers and `trackPopup`, so Android's Back closes the topmost layer.
    `dismissable: false` turns it off.

  - Add `trackFocusRecovery` to keep focus in a popup when its focused element goes away. `trackPopup` turns it on, with
    a `getFocusFallbackEls` option.

  - Fix `trackInteractionModality` not notifying subscribers on pointer movement.

  - Fix focus rings disappearing when the pointer moves after keyboard interaction.

  - Fix a virtual click changing the modality without notifying subscribers.

  - Fix a lone Alt, AltGraph or CapsLock press turning on focus rings.

  - Fix focus rings not showing when an accesskey moves focus.

  - Fix `aria-live="off"` content staying interactive outside an open modal.

  - Fix nested scroll detection at RTL, reversed and fractional-pixel scroll edges.

  - Add `isElementDisabled`, which also counts `aria-disabled` and `data-disabled`.

  - Fix a popup staying open when the user tabs or clicks away right after it opens.

  - Add `returnFocusTo` and `isFocusReturning` to `focus-visible`, to tell focus returning after a popup closes from
    focus the user moved.

### Patch Changes

- Updated dependencies [[`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- [#3790](https://github.com/chakra-ui/zag/pull/3790)
  [`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184) Thanks
  [@devunt](https://github.com/devunt)! - - Fix focus not returning to the element focused before a modal popup without
  a trigger opened, such as a dialog opened with `api.setOpen(true)`.
- Updated dependencies [[`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Minor Changes

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add the `Microtask` class, which runs only the last of
  the requests made before the next microtask.

### Patch Changes

- [#3778](https://github.com/chakra-ui/zag/pull/3778)
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - Fix the missing `@zag-js/dom-query/tabbable` export. It was
  nested under `./swipe` in the published `exports` map, so imports of `@zag-js/dom-query/tabbable` failed to resolve.
- Updated dependencies []:
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Move helpers from the root, and the
  removed DOM utility packages, into entrypoints by topic.

  ```diff
  - import { trackPress, createLiveRegion } from "@zag-js/dom-query"
  + import { trackPress } from "@zag-js/dom-query/press"
  + import { createLiveRegion } from "@zag-js/dom-query/live-region"
  ```

  | Entrypoint         | What's in it                                                                                                                 |
  | ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
  | `drag`             | `trackDrag`, `isDragStart`, `suppressNextClick`, `DRAG_DISTANCE`, the text-selection and pointer locks, `hasSelectionWithin` |
  | `press`            | `trackPress`, `trackLongPress`, `LONG_PRESS_STYLE`                                                                           |
  | `swipe`            | `trackSwipe`, `isDismissSwipe`, `settleSwipe`, `resistPast`, `releaseStrength`, `isSwipeIgnored`                             |
  | `tabbable`         | `getTabbables`, `getFocusables`, `isTabbable`, `getInitialFocus` and the other tabbable helpers                              |
  | `scroll`           | the scroll and overflow helpers, `trackScrollEnd`, `trackStickToBottom`, `createAutoScroll`                                  |
  | `observe`          | the shared resize and mutation observers, `createSharedIntersectionObserver`, `trackRenderedParts`                           |
  | `image`            | `loadImage`, `createCanvas`, `canvasToBlob`, `cropImage`, `cropImageToCanvas`, `svgToDataUrl`                                |
  | `live-region`      | `createLiveRegion`, from the removed `@zag-js/live-region`                                                                   |
  | `form`             | `trackFormControl`, `trackFieldsetDisabled`, the value setters and input events, `serializeForm`                             |
  | `inert`            | `inertOutside`, replacing the removed `@zag-js/aria-hidden`                                                                  |
  | `scroll-lock`      | `lockScroll`, from the removed `@zag-js/remove-scroll`'s `preventBodyScroll`                                                 |
  | `focus-trap`       | `trapFocus`, `FocusTrap`, from the removed `@zag-js/focus-trap`                                                              |
  | `focus-visible`    | `trackFocusVisible`, `isFocusVisible`, the interaction modality helpers, from the removed `@zag-js/focus-visible`            |
  | `caret`            | `getCaretPosition`, the caret and cursor helpers like `setCaretToEnd` and `restoreCursor`                                    |
  | `dismissable`      | `trackDismissableElement`, `trackPersistentLayer`, the layer helpers, from the removed `@zag-js/dismissable`                 |
  | `interact-outside` | `trackInteractOutside`, from the removed `@zag-js/interact-outside`                                                          |
  | `auto-resize`      | `autoResizeInput`, `autoresizeTextarea`, from the removed `@zag-js/auto-resize`                                              |
  | `safe-area`        | `trackSafeArea` and its geometry, from the removed `@zag-js/safe-area`                                                       |
  | `scroll-snap`      | the snap position helpers, from the removed `@zag-js/scroll-snap`                                                            |
  | `popup`            | `trackPopup`, which wires a popup's layer, focus, inertness and scroll lock from one `modal` option                          |
  - **Breaking:** Stop exporting internal helpers like `dispatchCustomEvent`, `waitForEvent`, `trackVisualViewport` and
    the `aria-controls` utilities from the root. `waitForElement` and `waitForPromise` move to tour (use `whenNode` to
    wait for an element) and `navigate` to navigation menu. Use `next` and `prev` from `@zag-js/utils/array` instead of
    `nextById`, `prevById` and `indexOfId`, and `createTypeahead` and `findByText` from `@zag-js/utils/search` with
    `getElementText` instead of `getByTypeahead`.

  - **Breaking:** Remove `isInView`, `getScrollPosition`, `getFirstFocusable`, `getLastTabbable`, `getNextTabbable`,
    `isVirtualPointerEvent`, `isVisualViewport`, `setVisuallyHidden` and `resizeObserverDevicePixelContentBox`, and make
    `getNearestScrollOffset` internal.

  - **Breaking:** Remove `observeAttributes` and `observeChildren`; use `createSharedMutationObserver`.

  - **Breaking:** Replace `trackPointerMove` with `trackDrag`, and `getEventStepValue` with `getEventMove`.

  - **Breaking:** Rename `getDataUrl` to `svgToDataUrl`. It rejects when the image fails to load instead of never
    settling.

  - **Breaking:** Replace `onEscapeKeyDown`, `onInteractOutside`, `onPointerDownOutside`, `onFocusOutside` and
    `onRequestDismiss` in `trackDismissableElement` and `trackPopup` with `dismissable`, a boolean or a function asked
    on each attempt. `onDismiss` gets `reason`, `event`, `target`, `focusable` and `contextmenu`.

    ```diff
      trackDismissableElement(content, {
    -   onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
    -   onInteractOutside(event) { if (dirty) event.preventDefault() },
    +   dismissable: () => !dirty,
        onDismiss: close,
      })
    ```

  - **Breaking:** Require `onLayerChange` in `trackDismissableElement`. Apply the layer index, nesting and
    pointer-blocking state it reports in your render output.

  - **Breaking:** Replace `onPointerDownOutside` and `onFocusOutside` in `trackInteractOutside` with one
    `onInteractOutside(details)`, with `type` (`"pointer"` or `"focus"`), `event`, `target`, `focusable` and
    `contextmenu`.

  - **Breaking:** Rename `trackDismissableBranch` to `trackPersistentLayer`. The layer now stays usable under modal
    popups: it keeps pointer events, isn't made inert, and the focus trap lets focus reach it.

  - **Breaking:** In `trackPopup`, replace `autoFocus: false` with `initialFocusEl: false`, `restoreFocus: false` with
    `finalFocusEl: false`, and rename `getReturnFocusEl` to `finalFocusEl`.

  - **Breaking:** Replace `proxyTabFocus(content, { triggerElement })` with
    `trackPopupTabOrder(content, triggerElement)` from `@zag-js/dom-query/popup`.

  - **Breaking:** Rename `trackSafeArea`'s `SafeAreaState` to `SafeAreaPhase`, with `anchored` and `settled` merged into
    `inside`.

  - **Breaking:** Use `{ x, y }` points and `{ x, y, width, height }` rects in `@zag-js/dom-query/safe-area`, and remove
    its `getConvexHull`, `getRectCorners`, `isPointInPolygon` and `isPointInRect`. Use `getConvexHull`,
    `getRectPolygon`, `isPointInPolygon` and `containsPoint` from `@zag-js/utils/geometry`.

  - Add `trackDrag`, which reports once a frame with `point`, `offset`, `delta`, `velocity` and the coalesced `events`,
    says in `onEnd` whether the drag started, moved or was cancelled, and with `input: "touch"` can take over a scroll.

  - Add `trackLongPress`, which calls `onHold` once a press lasts past `delay`, then every `interval` when set.

  - Add `trackSwipe`, which keeps a drag to allowed directions, locks to one axis and waits while nested content
    scrolls.

  - Add `getEventMove`, which reads a key as a step (larger with Shift or Page keys, smaller with Alt) or a jump to a
    bound.

  - Add `pointerType` to `trackPress` details, and report the real key or blur event for a key press instead of a
    synthetic pointer event at `0, 0`.

  - Add `trackStickToBottom` to keep a growing scroller's end in view until the user scrolls away.

  - Add `id` and `parentId` to `trackDismissableElement`. A layer belongs to the layer holding its opener, or the one
    `parentId` names, so dismissing a child keeps its owner open and closing an owner closes its children.

  - Add `isDismissedFromOutside` and `isDismissedFromInside` to check a dismissal's reason.

  - Add `inertOutside`, which makes everything outside its targets `inert`, with `aria-hidden` as the fallback. Live
    regions, `role="alert"`, `"log"` and `"status"` regions, and elements marked `data-inert-ignore` stay usable.

  - Add the `getOpenInteraction` option of `trackPopup` and `getClickInteraction`. A touch open focuses the content, so
    no on-screen keyboard opens.

  - Add `serializeForm`, which reads a form's values by name, with an array for a repeated name.

  - Add `@zag-js/dom-query/storage` to save a value in localStorage, sessionStorage or a cookie, follow its changes
    across the page and tabs, and read a cookie on the server.

  - Add `replaceInputText`, `trackCaret` and `setCaret` to `@zag-js/dom-query/caret`. `replaceInputText` edits a focused
    field so the browser can undo it.

  - Add `escapeSelectorValue`, which escapes a value for a quoted selector, so ids and item values with a quote,
    backslash or newline no longer break a lookup.

  - Add `getElementText`, which reads the text a person sees on an element: its `data-valuetext`, else its visible text,
    else its `aria-label`.

  - Add `getElementRect`, `getWindowRect` and `getViewportRect`, moved from `@zag-js/rect-utils`.

  - Add `addGlobalEvent`, `trackRenderedParts`, `closest` (which climbs out of shadow roots), `prefersReducedMotion`,
    `trackPrefersReducedMotion`, `getInputType`, `isFileInputElement` and `globalStore`.

  - Add `selectTextFrom`, `isTypingAtEnd` and `hasSelectionWithin`, and export the public types, like
    `HTMLElementWithValue`, from the root.

  - Change `trackPress` to call `onPressEnd` at the end of every press, then `onPress` when the press counts.

  - Share state like the layer stack, focus traps, the scroll lock count and the input modality across copies of
    dom-query.

  - Keep a modal's owned child layers usable under `inertOutside`, and let focus move into them.

  - Accept a getter for the focus trap's `persistentElements`.

  - Keep the scrollbar's space with `scrollbar-gutter` while the page is scroll-locked, falling back to padding added to
    the page's own. Set `--scrollbar-width` to how far fixed elements shift.

  - Wait for a scroll lock the app or another library already holds to clear, then take over.

  - Stop scroll chaining, rubber-banding and pull-to-refresh on the locked page in iOS, and put the page back when the
    keyboard moved it.

  - End `trackScrollEnd` on the native `scrollend` event, never while a finger is down or a trackpad's momentum runs.

  - Make `createAutoScroll` ramp up at an edge, keep scrolling past it, and handle reversed flex layouts. Its default
    speed rises from 4 to 6.

  - Respect reduced motion in `scrollToElement`.

  - Fix unlocking scroll clearing the page's own inline `overflow-x` or `overflow-y`.

  - Fix `suppressNextClick` letting a touch's click through.

  - Fix `trackPress` adding a key listener on every focus, ending a pointer press on another pointer's release or a
    later `pointercancel`, and restarting a key press on key repeat.

  - Fix `aria-controls` not finding an element in the controller's own shadow root.

  - Fix a dismissable layer checking the wrong element for an outside interaction inside a shadow root.

  - Fix modal dialogs inside a shadow root leaving the content beside them exposed to screen readers.

  - Fix a parent popover closing on touch when a press inside its nested popover closes the nested one.

  - Fix a deactivated focus trap returning focus after it was activated again.

  - Fix the iOS keyboard not opening for the initially focused field when a popup mounts its content through presence.

  - Fix opening a select, combobox or autocomplete with a selected option scrolling the page.

  - Fix `autoResizeInput` giving every ghost element the same `id` and inline styles, both auto-resize helpers updating
    after cleanup, and `autoresizeTextarea` leaving its `value` hook in place.

  - Fix an autoresizing textarea moving the page while typing, measuring twice on each key press, and capping at the
    wrong height with a `max-height` in `%` or `calc()`.

  - Fix `createLiveRegion`'s `destroy()` removing a region other instances still use, and one instance clearing
    another's newer message.

  - Fix `setStyle` dropping the element's own inline values on cleanup for camelCase properties like `paddingRight`.

  - Fix `isEditableElement` treating custom elements with `select` or `textarea` in their tag name as text fields.

  - Fix controls inside a disabled fieldset's first legend being treated as disabled.

  - Fix `getScrollSnapPositions` returning two positions a fraction of a pixel apart.

  - Fix `serializeForm` mixing up names like `constructor` or `__proto__` with object properties.

  - Add `@zag-js/dom-query/mask`. `trackInputMask` formats what's typed, pasted or autofilled into an input, keeps the
    caret after the same characters, and keeps edits on the browser's undo stack.

  - Add `createPatternMask` and `createNumberMask`. Pattern masks take `9`, `a` and `*` tokens, arrays of literals and
    `RegExp` slots, or a function that picks the pattern from the value. Number masks group as they're typed in the
    locale's digits and currency, and keep the raw value as an exact decimal string.

  - Add `formatMask` to format a raw value set from outside the input. It works without the DOM, like on the server.

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5

## 2.0.0-next.4

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix `isAndroid` returning `false` in Chrome on Android.
- Updated dependencies []:
  - @zag-js/types@2.0.0-next.4

## 2.0.0-next.3

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.49.1

## 1.49.0

### Patch Changes

- [#3676](https://github.com/chakra-ui/zag/pull/3676)
  [`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826) Thanks
  [@nilesh0002](https://github.com/nilesh0002)! - - Fix the hidden input's `aria-labelledby` in checkbox and switch
  pointing to a missing element when the label part isn't rendered.
  - Fix the content's `aria-labelledby` and `aria-describedby` in dialog, drawer and popover not updating when the title
    or description is added or removed while open.
  - Add `trackRenderedParts` to track which parts are in the DOM.
- Updated dependencies [[`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/types@1.49.0

## 1.48.0

### Patch Changes

- [#3599](https://github.com/chakra-ui/zag/pull/3599)
  [`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix clicks inside a same-origin iframe closing the popover, menu
  or dialog that contains it.
- Updated dependencies []:
  - @zag-js/types@1.48.0

## 1.47.0

### Minor Changes

- [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `getModifierKeys` and `hasModifierKey`.
  - Add `isFocusOutside` to check whether focus moved outside a set of containers.
  - Add `Timeout`, a `setTimeout` wrapper whose `start()` replaces any pending call.
  - Add `isScrollable` and `getScrollParent` to find the element that scrolls another.
  - Add `scrollToNearest` and `getNearestScrollOffset` to reveal an element by scrolling only one container.
  - Add `trackScrollEnd` to run a callback once scrolling pauses.
  - Add `getScrollTopToElement`, and fix `scrollToElement` ignoring borders, transforms and percentage scroll padding.
  - Fix `whenNode` resolving a frame late when the element mounts right away.
  - Fix typeahead not matching items that start with an accented or non-Latin character. Matching now ignores case and
    accents.
  - Fix the shared resize observers throwing when `ResizeObserver` is unavailable, such as in jsdom.
  - Fix `waitForElement` leaving its `MutationObserver` running after an abort or timeout.

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `getCaretPosition`, which measures the caret position in an
  input or textarea, returning `{ left, top, height }` relative to the element's bounding client rect. Useful for
  anchoring a popup (e.g. a mention menu) to the caret.

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fixed issue where `initialFocusEl` rejected `null`,
  despite it being handled at runtime. On `dialog` and `drawer` it was listed as a prop with a default, which stripped
  `null | undefined` from its public type.
  - Fixed issue where `Portal`'s `container` rejected the `RefObject<T | null>` that React 19's `useRef<T>(null)`
    returns.

- [#3304](https://github.com/chakra-ui/zag/pull/3304)
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Forward arguments from the cleanup `whenNode` returns to the
  cleanup `fn` returned, so callers can pass teardown intent through. Existing calls are unchanged.
- Updated dependencies [[`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f)]:
  - @zag-js/types@2.0.0-next.2

## 2.0.0-next.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@2.0.0-next.1

## 2.0.0-next.0

- @zag-js/types@1.46.0

## 1.45.0

### Minor Changes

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

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- [`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `getCaretPosition`, which measures the caret position in an
  input or textarea, returning `{ left, top, height }` relative to the element's bounding client rect. Useful for
  anchoring a popup (e.g. a mention menu) to the caret.

- [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix popups dismissing themselves right after opening when their
  content is kept mounted while closed and re-parented on open. The layer captured the element that was about to be
  detached, so interactions inside the live content counted as outside clicks.

  `defer: true` now always waits for the framework to commit, instead of resolving synchronously when an element happens
  to already be there.

- Updated dependencies []:
  - @zag-js/types@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2

## 1.43.1

### Patch Changes

- [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `Escape` being ignored right after a dismissable layer opens.
  `trackDismissableElement` deferred handler registration to the next animation frame, so a dialog, popover or menu was
  painted and focus-trapped while its layer was not yet on the stack. Under CPU load that gap grew well past one frame
  and swallowed the keypress. Handlers now register as soon as the node commits.
- Updated dependencies []:
  - @zag-js/types@1.43.1

## 1.43.0

### Minor Changes

- [`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve initial focus selection in dialogs and drawers. Mark
  chrome controls with `data-no-autofocus` to skip them, or mark the desired target with `data-autofocus`.

  ```jsx
  <div {...api.getContentProps()}>
    {/* skipped on open, still in tab order */}
    <button {...api.getCloseTriggerProps()} data-no-autofocus>
      Close
    </button>
    <button data-no-autofocus aria-label="Help">
      ?
    </button>

    {/* receives initial focus */}
    <input data-autofocus />
    <button>Save</button>
  </div>
  ```

  Priority: `initialFocusEl` → `[data-autofocus]` → first tabbable without `[data-no-autofocus]` → content root.

### Patch Changes

- [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `proxyTabFocus` so tabbing out of portalled content moves to
  the next tabbable after the trigger, instead of looping back into the content when the trigger is last on the page.

- [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Compose `data-ownedby` values when merging props, match owners as
  tokens in DOM queries, and expose `isOwnedBy` for membership checks.

- Updated dependencies []:
  - @zag-js/types@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.41.1

## 1.41.0

### Patch Changes

- [#3127](https://github.com/chakra-ui/zag/pull/3127)
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f) Thanks
  [@mbeckem](https://github.com/mbeckem)! - Accept ShadowRoot as argument for query and queryAll.

- [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `api.scrollTo(value, details?)` for programmatically
  scrolling to a heading. The optional `details.behavior` controls the scroll behavior; when omitted, the platform
  default applies.

  ```tsx
  api.scrollTo("installation", { behavior: "smooth" })
  ```

  - Rename `getScrollEl` context prop to `scrollEl` for consistency with other machines (e.g. `initialFocusEl`,
    `finalFocusEl`).

- Updated dependencies []:
  - @zag-js/types@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.38.1

## 1.38.0

### Patch Changes

- [`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix focus trapping when the content has a single effective tab
  stop, such as a native radio group.
  - Handle disconnected `initialFocus` nodes more safely.
- Updated dependencies []:
  - @zag-js/types@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.37.0

## 1.36.0

### Patch Changes

- [`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix controlled carousel inside dialog jumping or skipping pages.
  - Fix carousel navigation inside CSS-transformed containers (e.g., dialogs with open/close animations)
  - Fix scroll position drifting when container layout shifts (e.g., scrollbar removal)

- Updated dependencies []:
  - @zag-js/types@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.29.0

## 1.28.0

### Patch Changes

- [`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix dragging behavior that stops working after switching browser
  tabs or scrolling the page. The issue was caused by incorrectly checking `event.button` instead of `event.buttons` to
  detect interrupted drag operations.

- [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use shared `ResizeObserver` implementation across all
  machines. This significantly improves performance by using a single observer instance with `WeakMap` based
  subscriptions instead of creating separate observers for each component instance.
- Updated dependencies []:
  - @zag-js/types@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.27.1

## 1.27.0

### Minor Changes

- [`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for shadow DOM in all focus trap components
  (dialog, popover, tour, etc.)

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.24.0

## 1.23.0

### Patch Changes

- [#2697](https://github.com/chakra-ui/zag/pull/2697)
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a) Thanks
  [@nikparo](https://github.com/nikparo)! - Fix issue where `isActiveElement` checks don't consider the Shadow DOM.

- [#2548](https://github.com/chakra-ui/zag/pull/2548)
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **[New]** Introduce bottom sheet state machine to show secondary
  content anchored to the bottom of the screen

- [#2697](https://github.com/chakra-ui/zag/pull/2697)
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a) Thanks
  [@nikparo](https://github.com/nikparo)! - Fix issue where `getActiveElement` returns `activeElement` rather than
  `null` for focusable web components with no focusable children
- Updated dependencies []:
  - @zag-js/types@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.9

## 1.21.8

### Patch Changes

- [#2656](https://github.com/chakra-ui/zag/pull/2656)
  [`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix Firefox virtual click detection by removing deprecated
  `mozInputSource` check and using `PointerEvent.pointerType === ""` with `isTrusted`. Preserves Android-specific
  behavior.

- Updated dependencies []:
  - @zag-js/types@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.5

## 1.15.4

### Patch Changes

- [`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue in Svelte where menu and combobox items rendered as
  links don't work.

- Updated dependencies []:
  - @zag-js/types@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.9.0

## 1.8.2

### Patch Changes

- [`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix resize observe for radio group and tabs indicator

- Updated dependencies []:
  - @zag-js/types@1.8.2

## 1.8.1

### Patch Changes

- [`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve platform detection logic to detect `macOS` and `iOS`
  correctly.

- Updated dependencies []:
  - @zag-js/types@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@0.82.0

## 0.81.2

### Patch Changes

- [`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Don't reset form fields if reset event is cancelled.

- Updated dependencies []:
  - @zag-js/types@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/types@0.81.1

## 0.81.0

### Minor Changes

- [`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `navigate` context property to handle custom
  router navigations when trigger is rendered as a link.

  Here's a React example usage with the tabs machine.

  ```tsx
  const [state, send] = useMachine(
    tabs.machine({
      id: useId(),
      value: "nils",
      // use router.push to navigate to the selected tab
      navigate(details) {
        router.push(`#${details.value}`)
      },
    }),
  )
  ```

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/types@0.81.0

## 0.80.0

### Patch Changes

- [`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue in QR Code export where `getDataUrl` doesn't render the
  full sized QR code.

## 0.79.3

## 0.79.2

### Patch Changes

- [`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where dialog or popover closes when the focused
  element is removed from the DOM.
  - Improve touch device outside interaction detection.

## 0.79.1

## 0.79.0

## 0.78.3

## 0.78.2

### Patch Changes

- [`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where signature pad `getDataUrl(...)` doesn't render the
  correctly scaled image in Firefox

## 0.78.1

## 0.78.0

## 0.77.1

## 0.77.0

### Minor Changes

- [`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor treeview to use the new tree collection for better
  rendering and logic management.

## 0.76.0

## 0.75.0

## 0.74.2

## 0.74.1

## 0.74.0

## 0.73.1

## 0.73.0

## 0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

## 0.70.0

## 0.69.0

### Minor Changes

- [`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for focus visible across components.
  - **Switch, Checkbox, Radio Group:** The `data-focus-visible` attribute to the selected radio button when it is
    interacted with the keyboard.
  - **Tooltip:** Focus behavior only opens when the tooltip trigger is focused with keyboard.

## 0.68.1

## 0.68.0

## 0.67.0

## 0.66.1

## 0.66.0

## 0.65.1

## 0.65.0

## 0.64.0

## 0.63.0

### Patch Changes

- [#1696](https://github.com/chakra-ui/zag/pull/1696)
  [`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a) Thanks
  [@ocavue](https://github.com/ocavue)! - - Fix an issue where `isHTMLElement` throws an error in Node.js environments.
  - Fix an issue where `isNode` throws an error for `null` or `undefined` values.

## 0.62.1

## 0.62.0

## 0.61.1

## 0.61.0

## 0.60.0

## 0.59.0

## 0.58.3

## 0.58.2

## 0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

## 0.57.0

## 0.56.1

## 0.56.0

## 0.55.0

## 0.54.0

## 0.53.0

## 0.52.0

## 0.51.2

### Patch Changes

- [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where keydown event might not fire in React due to
  `nativeEvent` currentTarget not been set sometimes.

## 0.51.1

## 0.51.0

## 0.50.0

## 0.49.0

## 0.48.0

## 0.47.0

## 0.46.0

## 0.45.0

## 0.44.0

## 0.43.0

## 0.42.0

## 0.41.0

## 0.40.0

## 0.39.0

## 0.38.1

## 0.38.0

## 0.37.3

## 0.37.2

## 0.37.1

## 0.37.0

## 0.36.3

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.0

## 0.34.0

## 0.33.2

## 0.33.1

## 0.33.0

## 0.32.1

## 0.32.0

## 0.31.1

## 0.31.0

## 0.30.0

## 0.29.0

## 0.28.1

## 0.28.0

## 0.27.1

## 0.27.0

## 0.26.0

## 0.25.0

## 0.24.0

## 0.23.0

## 0.22.0

## 0.21.0

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

## 0.19.1

## 0.19.0

## 0.18.0

## 0.17.0

### Minor Changes

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machine event handling and rename `PublicApi` to `Api`

## 0.16.0

## 0.15.0

## 0.14.0

### Patch Changes

- [`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor machines to avoid the use of `dom.queryById`, this
  causes the machine to throw in React when the `key` of an element is reassigned.
  - Remove `queryById` from the `createScope` function.

## 0.13.0

## 0.12.0

## 0.11.2

## 0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

## 0.10.5

## 0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- [#694](https://github.com/chakra-ui/zag/pull/694)
  [`775f11c9`](https://github.com/chakra-ui/zag/commit/775f11c96759197fcbad14b5b8a0fbde095efc55) Thanks
  [@pawelblaszczyk5](https://github.com/pawelblaszczyk5)! - Improve DOM detection code

## 0.10.2

## 0.10.1

## 0.10.0

### Patch Changes

- [`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `isSelfEvent` function to check if an event originated from an
  element's descendant

## 0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

## 0.1.4

### Patch Changes

- [#543](https://github.com/chakra-ui/zag/pull/543)
  [`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8) Thanks
  [@blukai](https://github.com/blukai)! - Fix issue with isTouchDevice usage

## 0.1.3

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

## 0.1.2

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

## 0.1.1

### Patch Changes

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

## 0.1.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

### Patch Changes

- [#356](https://github.com/chakra-ui/zag/pull/356)
  [`454070e8`](https://github.com/chakra-ui/zag/commit/454070e869619cef905818dfc5248ce60dff94ef) Thanks
  [@anubra266](https://github.com/anubra266)! - - Move `defineDomHelpers` to new package `@zag-js/dom-query`
  - Add `createEmitter` and `createListener` helpers for custom event handling
