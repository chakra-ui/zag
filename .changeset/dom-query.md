---
"@zag-js/dom-query": minor
---

- Change `getScrollParent` to return the nearest ancestor that can scroll right now, with new `axis` and `stop` options.

- Remove `getNearestScrollableAncestor`; use `getScrollParent`.

- Support `focus({ focusVisible })` to force focus rings on or off.

- Add `trackPageFocus` to report the user leaving and returning to the page, across same-origin frames.

- Add `isElementHidden` to check for `hidden`, `display: none`, `visibility: hidden` or `inert`.

- Add `closeWatcher` to dismissable layers and `trackPopup`, so Android's Back closes the topmost layer.
  `dismissable: false` turns it off.

- Add `trackFocusRecovery` to keep focus in a popup when its focused element goes away. `trackPopup` turns it on, with a
  `getFocusFallbackEls` option.

- Fix `trackInteractionModality` not notifying subscribers on pointer movement.

- Fix focus rings disappearing when the pointer moves after keyboard interaction.

- Fix a virtual click changing the modality without notifying subscribers.

- Fix a lone Alt, AltGraph or CapsLock press turning on focus rings.

- Fix focus rings not showing when an accesskey moves focus.

- Fix `aria-live="off"` content staying interactive outside an open modal.

- Fix nested scroll detection at RTL, reversed and fractional-pixel scroll edges.

- Add `isElementDisabled`, which also counts `aria-disabled` and `data-disabled`.

- Fix a popup staying open when the user tabs or clicks away right after it opens.

- Add `returnFocusTo` and `isFocusReturning` to `focus-visible`, to tell focus returning after a popup closes from focus
  the user moved.
