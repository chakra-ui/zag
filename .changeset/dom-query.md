---
"@zag-js/dom-query": major
---

**Breaking:** Move helpers from the root into entrypoints by topic.

```diff
- import { trackPress, resizeObserverBorderBox, getDataUrl, createLiveRegion } from "@zag-js/dom-query"
+ import { trackPress } from "@zag-js/dom-query/press"
+ import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
+ import { svgToDataUrl } from "@zag-js/dom-query/image"
+ import { createLiveRegion } from "@zag-js/dom-query/live-region"
+ import { trackFormControl } from "@zag-js/dom-query/form"
+ import { inertOutside } from "@zag-js/dom-query/inert"
+ import { lockScroll } from "@zag-js/dom-query/scroll-lock"
+ import { trapFocus } from "@zag-js/dom-query/focus-trap"
+ import { trackDismissableElement } from "@zag-js/dom-query/dismissable"
```

**Breaking:** Move the DOM utility packages into dom-query entrypoints, and remove the packages.

| Entrypoint         | What's in it                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `drag`             | `trackDrag`, `isDragStart`, `suppressNextClick`, `DRAG_DISTANCE`, the text-selection and pointer locks, `hasSelectionWithin` |
| `press`            | `trackPress`, `trackLongPress`, `LONG_PRESS_STYLE`                                                                           |
| `swipe`            | `trackSwipe`, `isDismissSwipe`, `settleSwipe`, `resistPast`, `releaseStrength`, `isSwipeIgnored`                             |
| `tabbable`         | `getTabbables`, `getFocusables`, `isTabbable`, `getInitialFocus` and the other tabbable helpers                              |
| `scroll`           | the scroll and overflow helpers, `trackScrollEnd`, `trackStickToBottom`, `createAutoScroll`                                  |
| `observe`          | the shared resize and mutation observers, and `createSharedIntersectionObserver`                                             |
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

- **Breaking:** In `trackPopup`, replace `autoFocus: false` with `initialFocusEl: false` and `restoreFocus: false` with
  `finalFocusEl: false`. Rename `getReturnFocusEl` to `finalFocusEl`.
- **Breaking:** Replace `proxyTabFocus(content, { triggerElement })` with `trackPopupTabOrder(content, triggerElement)`
  from `@zag-js/dom-query/popup`.

- Add `serializeForm`, which reads a form's values by name, with an array for a repeated name.

- **Breaking:** Replace `trackPointerMove` with `trackDrag`, and `getEventStepValue` with `getEventMove`.

- **Breaking:** Rename `getDataUrl` to `svgToDataUrl`. It rejects when the image fails to load instead of never
  settling.

- **Breaking:** Remove `observeAttributes` and `observeChildren`; use `createSharedMutationObserver`.

- **Breaking:** Remove `isInView`, `getScrollPosition`, `getFirstFocusable`, `getLastTabbable`, `getNextTabbable`,
  `isVirtualPointerEvent`, `isVisualViewport`, `setVisuallyHidden` and `resizeObserverDevicePixelContentBox`, and make
  `getNearestScrollOffset` internal.

**Gestures**

- Add `trackDrag`: it reports once a frame with `point`, `offset`, `delta`, `velocity` and the coalesced `events`, says
  in `onEnd` whether the drag started, moved or was cancelled, and with `input: "touch"` can take a touch over from a
  scroll.

- Add `trackLongPress`, which calls `onHold` once a press lasts past `delay`, then every `interval` when set.

- Add `trackSwipe`, which keeps a drag to allowed directions, locks to one axis and waits while nested content can still
  scroll.

- Add `getEventMove`, which reads a key as a step (larger with Shift or Page keys, smaller with Alt) or a jump to a
  bound.

- Fix `suppressNextClick` letting a touch's click through.

**Scroll**

- Add `trackStickToBottom` to keep a growing scroller's end in view until the user scrolls away.

- End `trackScrollEnd` on the native `scrollend` event, and never while a finger is down.

- Make `createAutoScroll` ramp up at an edge, keep scrolling past it, and handle reversed flex layouts. Its default
  speed rises from 4 to 6.

- Respect reduced motion in `scrollToElement`.

**Scroll lock**

- Keep the scrollbar's space with `scrollbar-gutter` while the page is locked, so fixed elements don't shift. Fall back
  to padding where the browser can't, added to the page's own padding instead of replacing it.

- Set `--scrollbar-width` to how far fixed elements shift: `0px` when the gutter holds.

- Wait for a lock the app or another library already holds to clear, then take over, instead of restoring it after ours
  ends.

- Stop scroll chaining on iOS: a swipe at a nested scroller's edge, or its momentum, no longer drags the page. Range
  inputs and text-selection drags still work, and a gesture keeps the axis it started on.

- Put the page back on iOS when the keyboard or a focused field moved it while locked.

- Stop the locked page from rubber-banding or triggering pull-to-refresh.

- Fix unlocking clearing the page's own inline `overflow-x` or `overflow-y`.

**Popups**

- **Breaking:** Rename `trackDismissableBranch` to `trackPersistentLayer`. A registered layer now stays usable under
  modal popups too: it keeps pointer events, isn't made inert, and the focus trap lets focus reach it, with Tab entering
  it from its root.

  ```diff
  - trackDismissableBranch(() => toaster)
  + trackPersistentLayer(() => toaster)
  ```

- Add `id` and `parentId` to `trackDismissableElement`. A layer belongs to the layer holding its opener, or to the one
  `parentId` names, so dismissing a child keeps its owner open and closing an owner closes its children.

- Keep a modal's owned child layers usable under `inertOutside`, and let focus move into them without the trap pulling
  it back.

- Accept a getter for the focus trap's `persistentElements`.

- Fix `aria-controls` not finding an element in the controller's own shadow root, so a menu opened from inside a shadow
  root stays usable under a modal.

- **Breaking:** `trackDismissableElement` takes `dismissable`, a boolean or a function asked on each attempt, in place
  of `onEscapeKeyDown`, `onInteractOutside`, `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss`.
  `onDismiss` gets the details: `reason`, `event`, `target`, `focusable` and `contextmenu`. `trackPopup` takes the same
  two options.

  ```diff
    trackDismissableElement(content, {
  -   onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
  -   onInteractOutside(event) { if (dirty) event.preventDefault() },
  +   dismissable: () => !dirty,
      onDismiss: close,
    })
  ```

- **Breaking:** `trackInteractOutside` takes one `onInteractOutside(details)`, with `type` (`"pointer"` or `"focus"`),
  `event`, `target`, `focusable` and `contextmenu`, in place of `onPointerDownOutside` and `onFocusOutside`. Narrowing
  on `type` gives the matching event.

- Add `isDismissedFromOutside` and `isDismissedFromInside` to check a dismissal's reason.

**Other**

- Add `escapeSelectorValue`, which escapes a value for a quoted selector the way browsers serialize CSS strings. The
  machines use it for ids and item values, so a value with a quote, backslash or newline no longer breaks a lookup.

- **Breaking:** The root exports only the shared DOM helpers. Internal helpers like `dispatchCustomEvent`,
  `waitForEvent`, `trackVisualViewport` and the `aria-controls` utilities are no longer exported. `waitForElement` and
  `waitForPromise` move to tour, their only user; use `whenNode` to wait for an element. `navigate` moves to navigation
  menu, its only user. `nextById`, `prevById` and `indexOfId` are removed in favor of `next` and `prev` from
  `@zag-js/utils/array`. `getByTypeahead` is removed; use `createTypeahead` and `findByText` from
  `@zag-js/utils/search`, with `getElementText` to read an element's text.

- Share state like the layer stack, focus traps, the scroll lock count and the input modality across copies of
  dom-query, so a page that installs it twice still agrees.

- Fix a dismissable layer checking the wrong element for an outside interaction inside a shadow root.

- Fix a deactivated focus trap returning focus after it was activated again.

- Fix `autoResizeInput` giving every ghost element the same `id` and inline styles; it now styles them from one
  stylesheet. Fix both auto-resize helpers updating after cleanup, and `autoresizeTextarea` leaving its `value` hook in
  place.

- **Breaking:** `trackSafeArea`'s `SafeAreaState` is now `SafeAreaPhase`, with `anchored` and `settled` merged into
  `inside`.

- Add `inertOutside`, which makes everything outside its targets `inert`, with `aria-hidden` as the fallback. Live
  regions and elements marked `data-inert-ignore` stay usable.

- Fix `setStyle` dropping the element's own inline values on cleanup for camelCase properties like `paddingRight`.

- Fix modal dialogs inside a shadow root leaving the content beside them exposed to screen readers, and hiding nothing
  in a nested shadow root.

- Add `addGlobalEvent` to share one native listener per target and event.

- Add `trackRenderedParts` to `observe`, which reports which parts are in the DOM as they mount and unmount.

- Add `getElementText`, which reads the text a person sees on an element: its `data-valuetext`, else its text without
  hidden or `aria-hidden` parts, else its `aria-label`.

- Add `getElementRect`, `getWindowRect` and `getViewportRect`, moved from `@zag-js/rect-utils`.

- Add `selectTextFrom`, `isTypingAtEnd` and `hasSelectionWithin`, and export the public types, like
  `HTMLElementWithValue`, from the root.

- Fix `createLiveRegion`'s `destroy()` removing a shared region that other components still announce into.

- Fix `isEditableElement` treating custom elements with `select` or `textarea` in their tag name as text fields.

- Fix controls inside a disabled fieldset's first legend being treated as disabled.

- Fix the iOS keyboard not opening for the initially focused field when a popup mounts its content through presence. The
  focus trap now activates as soon as its content is in the DOM and visible.

- Add `@zag-js/dom-query/storage` to save a value in localStorage, sessionStorage or a cookie, follow its changes across
  the page and other tabs, and read a cookie's value on the server.

```ts
import { createCookieStorage } from "@zag-js/dom-query/storage"

const layouts = createCookieStorage({ key: "layouts", defaultValue: {} as Record<string, number[]> })

// server: the request's Cookie header, or the framework's cookie object
const initial = layouts.read(await cookies())

// client
const saved = useSyncExternalStore(layouts.subscribe, layouts.get, () => initial)
```

- Fix `getScrollSnapPositions` returning two positions a fraction of a pixel apart, which gave a carousel an extra page.

- Add `closest`, an `Element.closest()` that also climbs out of shadow roots.

- Fix `serializeForm` mixing up names like `constructor` or `__proto__` with object properties.

- Add `isFileInputElement`, and export `globalStore` for state shared by every copy of a package on the page.

**Breaking:** `@zag-js/dom-query/safe-area` uses `{ x, y }` points and `{ x, y, width, height }` rects. It no longer
exports `getConvexHull`, `getRectCorners`, `isPointInPolygon` or `isPointInRect`; use `getConvexHull`, `getRectPolygon`,
`isPointInPolygon` and `containsPoint` from `@zag-js/utils/geometry`.

- Add the `getOpenInteraction` option of `trackPopup` and `getClickInteraction`. A touch open focuses the content, so no
  on-screen keyboard opens.

- Add `prefersReducedMotion` and `trackPrefersReducedMotion`.

- Add `getInputType`, the `inputType` of a native or framework input event.

- Fix a parent popover closing on touch when a press inside its nested popover closes the nested one.

- Fix an autoresizing textarea moving the page while typing near the bottom of a scrolled page, most visible on phones
  and in Safari. Scroll positions are now restored after each measure, including scroll containers outside a shadow
  root.

- Fix a `max-height` set in `%` or `calc()` capping an autoresizing textarea at the wrong height, or hiding text that
  should scroll.

- Fix an autoresizing textarea measuring twice on each key press. It now re-measures on width changes only, besides
  typing and value updates.

- Fix opening a select, combobox or autocomplete with a selected option scrolling the page. `scrollIntoView` now only
  scrolls `rootEl`.

- Add `replaceInputText`, `trackCaret` and `setCaret` to `@zag-js/dom-query/caret`. `replaceInputText` edits a focused
  field so the browser can undo it, and returns `false` for fields without text selection, like `number` or `email`.

- Fix a live region clearing another instance's newer message when its timeout ends or `clear()` is called.

- Fix a removed live region being recreated without its instance count, so the first `destroy()` removed it from the
  others.

- Keep `role="alert"`, `role="log"` and `role="status"` regions without `aria-live` reachable under `inertOutside`.

- Fix `trackPress` adding a key listener on every focus, so a key press started once per earlier focus and cleanup left
  the older listeners behind.

- Fix `trackPress` ending a pointer press on another pointer's release or on a later `pointercancel`, and starting a key
  press again on key repeat.

- Change `trackPress` to call `onPressEnd` at the end of every press, then `onPress` when the press counts. A pointer
  press used to call one or the other, and a key press both in the opposite order.
- Add `pointerType` to `trackPress` details, and report the real key or blur event for a key press, with the center of
  the keyboard node as its `point`, instead of a synthetic pointer event at `0, 0`.
- **Breaking:** Require `onLayerChange` in `trackDismissableElement`. Apply the layer index, nesting and
  pointer-blocking state it reports in your render output.
- Fix `trackScrollEnd` ending a scroll while a trackpad's momentum still runs in Safari; it now waits for scrolling to
  pause.
