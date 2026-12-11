---
"@zag-js/dom-query": major
---

- **Breaking:** Move helpers from the root, and the removed DOM utility packages, into entrypoints by topic.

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
  `onRequestDismiss` in `trackDismissableElement` and `trackPopup` with `dismissable`, a boolean or a function asked on
  each attempt. `onDismiss` gets `reason`, `event`, `target`, `focusable` and `contextmenu`.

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

- **Breaking:** Replace `proxyTabFocus(content, { triggerElement })` with `trackPopupTabOrder(content, triggerElement)`
  from `@zag-js/dom-query/popup`.

- **Breaking:** Rename `trackSafeArea`'s `SafeAreaState` to `SafeAreaPhase`, with `anchored` and `settled` merged into
  `inside`.

- **Breaking:** Use `{ x, y }` points and `{ x, y, width, height }` rects in `@zag-js/dom-query/safe-area`, and remove
  its `getConvexHull`, `getRectCorners`, `isPointInPolygon` and `isPointInRect`. Use `getConvexHull`, `getRectPolygon`,
  `isPointInPolygon` and `containsPoint` from `@zag-js/utils/geometry`.

- Add `trackDrag`, which reports once a frame with `point`, `offset`, `delta`, `velocity` and the coalesced `events`,
  says in `onEnd` whether the drag started, moved or was cancelled, and with `input: "touch"` can take over a scroll.

- Add `trackLongPress`, which calls `onHold` once a press lasts past `delay`, then every `interval` when set.

- Add `trackSwipe`, which keeps a drag to allowed directions, locks to one axis and waits while nested content scrolls.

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

- Add the `getOpenInteraction` option of `trackPopup` and `getClickInteraction`. A touch open focuses the content, so no
  on-screen keyboard opens.

- Add `serializeForm`, which reads a form's values by name, with an array for a repeated name.

- Add `@zag-js/dom-query/storage` to save a value in localStorage, sessionStorage or a cookie, follow its changes across
  the page and tabs, and read a cookie on the server.

- Add `replaceInputText`, `trackCaret` and `setCaret` to `@zag-js/dom-query/caret`. `replaceInputText` edits a focused
  field so the browser can undo it.

- Add `escapeSelectorValue`, which escapes a value for a quoted selector, so ids and item values with a quote, backslash
  or newline no longer break a lookup.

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

- Fix `trackPress` adding a key listener on every focus, ending a pointer press on another pointer's release or a later
  `pointercancel`, and restarting a key press on key repeat.

- Fix `aria-controls` not finding an element in the controller's own shadow root.

- Fix a dismissable layer checking the wrong element for an outside interaction inside a shadow root.

- Fix modal dialogs inside a shadow root leaving the content beside them exposed to screen readers.

- Fix a parent popover closing on touch when a press inside its nested popover closes the nested one.

- Fix a deactivated focus trap returning focus after it was activated again.

- Fix the iOS keyboard not opening for the initially focused field when a popup mounts its content through presence.

- Fix opening a select, combobox or autocomplete with a selected option scrolling the page.

- Fix `autoResizeInput` giving every ghost element the same `id` and inline styles, both auto-resize helpers updating
  after cleanup, and `autoresizeTextarea` leaving its `value` hook in place.

- Fix an autoresizing textarea moving the page while typing, measuring twice on each key press, and capping at the wrong
  height with a `max-height` in `%` or `calc()`.

- Fix `createLiveRegion`'s `destroy()` removing a region other instances still use, and one instance clearing another's
  newer message.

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
